import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CartItem } from "./cart-item.entity";
import { AddCartItemDto } from "./dto/add-cart-item.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";
import { Product } from "../products/product.entity";
import { PricingEngine } from "../pricing/pricing.engine";
import { PricingService } from "../pricing/pricing.service";

@Injectable()
export class CartService {
  private readonly pricingEngine = new PricingEngine();

  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepo: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    private readonly pricingService: PricingService,
  ) {}

  async getUserCart(userId: number) {
    const items = await this.cartRepo.find({
      where: { userId },
      relations: { product: true },
      order: { id: "DESC" },
    });

    const formattedItems = items.map((item) => {
      const price =
        item.product.dynamicPrice !== null && item.product.dynamicPrice !== undefined
          ? Number(item.product.dynamicPrice)
          : this.pricingEngine.calculate(Number(item.product.basePrice), item.product.stock);
      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: price,
        lineTotal: price * item.quantity,
        product: item.product,
      };
    });

    const totalAmount = formattedItems.reduce((sum, item) => sum + item.lineTotal, 0);

    return {
      items: formattedItems,
      totalAmount,
      totalItems: formattedItems.reduce((sum, item) => sum + item.quantity, 0),
    };
  }

  async addItem(userId: number, dto: AddCartItemDto) {
    const product = await this.productRepo.findOneBy({ id: dto.productId });
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const existing = await this.cartRepo.findOne({
      where: { userId, productId: dto.productId },
    });

    const nextQuantity = (existing?.quantity ?? 0) + dto.quantity;
    if (product.stock < nextQuantity) {
      throw new BadRequestException("Stock not available");
    }

    if (existing) {
      existing.quantity = nextQuantity;
      await this.cartRepo.save(existing);
      await this.pricingService.registerCartDelta(dto.productId, dto.quantity);
      return this.getUserCart(userId);
    }

    const item = this.cartRepo.create({
      userId,
      productId: dto.productId,
      quantity: dto.quantity,
    });

    await this.cartRepo.save(item);
    await this.pricingService.registerCartDelta(dto.productId, dto.quantity);
    return this.getUserCart(userId);
  }

  async updateItem(userId: number, productId: number, dto: UpdateCartItemDto) {
    const product = await this.productRepo.findOneBy({ id: productId });
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const existing = await this.cartRepo.findOne({
      where: { userId, productId },
    });
    if (!existing) {
      throw new NotFoundException("Cart item not found");
    }

    if (product.stock < dto.quantity) {
      throw new BadRequestException("Stock not available");
    }

    const quantityDelta = dto.quantity - existing.quantity;
    existing.quantity = dto.quantity;
    await this.cartRepo.save(existing);
    await this.pricingService.registerCartDelta(productId, quantityDelta);
    return this.getUserCart(userId);
  }

  async removeItem(userId: number, productId: number) {
    const existing = await this.cartRepo.findOne({
      where: { userId, productId },
    });
    if (!existing) {
      throw new NotFoundException("Cart item not found");
    }

    await this.cartRepo.delete({ userId, productId });
    await this.pricingService.registerCartDelta(productId, -existing.quantity);
    return this.getUserCart(userId);
  }

  async clearCart(userId: number) {
    const items = await this.cartRepo.find({
      where: { userId },
    });
    await this.cartRepo.delete({ userId });
    for (const item of items) {
      await this.pricingService.registerCartDelta(item.productId, -item.quantity);
    }
    return this.getUserCart(userId);
  }
}
