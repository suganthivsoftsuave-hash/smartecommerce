import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Product } from "./product.entity";
import { CreateProductDto } from "./dto/create-product.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { PricingEngine } from "../pricing/pricing.engine";

@Injectable()
export class ProductService {
  private readonly pricingEngine = new PricingEngine();

  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,
  ) {}

  async findAll(filters?: {
    q?: string;
    productType?: string;
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    sortBy?: "newest" | "priceAsc" | "priceDesc" | "stockDesc";
    page?: number;
    limit?: number;
  }) {
    const qb = this.repo.createQueryBuilder("product");

    if (filters?.q) {
      qb.andWhere("LOWER(product.name) LIKE :search", {
        search: `%${filters.q.toLowerCase()}%`,
      });
    }

    if (filters?.productType) {
      qb.andWhere("LOWER(product.productType) = :productType", {
        productType: filters.productType.toLowerCase(),
      });
    }

    if (filters?.minPrice !== undefined) {
      qb.andWhere("product.basePrice >= :minPrice", { minPrice: filters.minPrice });
    }

    if (filters?.maxPrice !== undefined) {
      qb.andWhere("product.basePrice <= :maxPrice", { maxPrice: filters.maxPrice });
    }

    if (filters?.inStock !== undefined) {
      if (filters.inStock) {
        qb.andWhere("product.stock > 0");
      } else {
        qb.andWhere("product.stock <= 0");
      }
    }

    switch (filters?.sortBy) {
      case "priceAsc":
        qb.orderBy("product.dynamicPrice", "ASC");
        break;
      case "priceDesc":
        qb.orderBy("product.dynamicPrice", "DESC");
        break;
      case "stockDesc":
        qb.orderBy("product.stock", "DESC");
        break;
      default:
        qb.orderBy("product.id", "DESC");
    }

    const page = Math.max(1, Number(filters?.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(filters?.limit ?? 20)));

    qb.skip((page - 1) * limit);
    qb.take(limit);

    const [products, total] = await qb.getManyAndCount();
    const items = products.map((product) => this.mapProduct(product));

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async findOne(id: number) {
    const product = await this.repo.findOneBy({ id });
    if (!product) {
      return null;
    }

    return this.mapProduct(product);
  }

  async create(dto: CreateProductDto) {
    const dynamicPrice = this.pricingEngine.calculate(dto.basePrice, dto.stock);
    const imageUrls = this.normalizeImageUrls(dto.imageUrls, dto.image);

    const product = this.repo.create({
      name: dto.name,
      productType: dto.productType,
      basePrice: dto.basePrice,
      stock: dto.stock,
      dynamicPrice,
      image: imageUrls[0] ?? dto.image,
      imageGallery: imageUrls.length ? JSON.stringify(imageUrls) : undefined,
    });

    const saved = await this.repo.save(product);
    return this.mapProduct(saved);
  }

  async update(id: number, dto: UpdateProductDto) {
    const existing = await this.repo.findOneBy({ id });
    if (!existing) {
      throw new NotFoundException("Product not found");
    }

    const {
      imageUrls,
      image,
      name,
      productType,
      basePrice,
      stock,
    } = dto;

    const nextBasePrice = basePrice ?? Number(existing.basePrice);
    const nextStock = stock ?? existing.stock;
    const dynamicPrice = this.pricingEngine.calculate(nextBasePrice, nextStock);

    const updatePayload: Partial<Product> = {
      name,
      productType,
      basePrice,
      stock,
      image,
      dynamicPrice,
    };

    if (imageUrls || image !== undefined) {
      const normalizedImageUrls = this.normalizeImageUrls(
        imageUrls,
        image ?? existing.image ?? undefined,
      );
      updatePayload.image = normalizedImageUrls[0] ?? undefined;
      updatePayload.imageGallery = normalizedImageUrls.length
        ? JSON.stringify(normalizedImageUrls)
        : undefined;
    }

    await this.repo.update(id, updatePayload);
    const updated = await this.repo.findOne({ where: { id } });
    if (!updated) {
      throw new NotFoundException("Product not found");
    }
    return this.mapProduct(updated);
  }

  async delete(id: number) {
    return this.repo.delete(id);
  }

  async shareProduct(id: number, recipientEmail?: string) {
    const product = await this.findOne(id);
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const frontendBase = process.env.FRONTEND_BASE_URL ?? "http://localhost:4200";
    const shareUrl = `${frontendBase}/product/${product.id}`;
    const shareText = `Check out ${product.name} for Rs.${Number(product.dynamicPrice)}.`;
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedText = encodeURIComponent(shareText);

    const emailSubject = encodeURIComponent(`Check this product: ${product.name}`);
    const emailBody = encodeURIComponent(`${shareText}\n\n${shareUrl}`);

    const emailShare =
      recipientEmail && recipientEmail.includes("@")
        ? `mailto:${encodeURIComponent(recipientEmail)}?subject=${emailSubject}&body=${emailBody}`
        : `mailto:?subject=${emailSubject}&body=${emailBody}`;

    return {
      productId: product.id,
      shareUrl,
      shareText,
      shareTargets: {
        whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
        telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
        email: emailShare,
      },
      product,
    };
  }

  private mapProduct(product: Product) {
    return {
      ...product,
      imageUrls: this.parseImageGallery(product.imageGallery, product.image),
    };
  }

  private parseImageGallery(imageGallery?: string | null, fallbackImage?: string | null) {
    const urls: string[] = [];

    if (imageGallery) {
      try {
        const parsed = JSON.parse(imageGallery);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (typeof item === "string" && item.trim()) {
              urls.push(item.trim());
            }
          }
        }
      } catch {
        // Ignore invalid historical values.
      }
    }

    if (fallbackImage && !urls.includes(fallbackImage)) {
      urls.unshift(fallbackImage);
    }

    return urls;
  }

  private normalizeImageUrls(imageUrls?: string[], singleImage?: string) {
    const merged = [
      ...(imageUrls ?? []),
      ...(singleImage ? [singleImage] : []),
    ]
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    return [...new Set(merged)];
  }
}
