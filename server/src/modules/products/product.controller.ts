import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
} from "@nestjs/common";
import { ProductService } from "./product.service";
import { PricingService } from "../pricing/pricing.service";

@Controller("products")
export class ProductController {
  constructor(
    private readonly service: ProductService,
    private readonly pricingService: PricingService,
  ) {}

  @Get()
  async getAll(
    @Query("q") q?: string,
    @Query("productType") productType?: string,
    @Query("minPrice") minPrice?: string,
    @Query("maxPrice") maxPrice?: string,
    @Query("inStock") inStock?: string,
    @Query("sortBy") sortBy?: "newest" | "priceAsc" | "priceDesc" | "stockDesc",
    @Query("page") page?: string,
    @Query("limit") limit?: string,
  ) {
    const result = await this.service.findAll({
      q,
      productType,
      minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
      inStock:
        inStock !== undefined
          ? ["true", "1", "yes"].includes(inStock.toLowerCase())
          : undefined,
      sortBy,
      page: page !== undefined ? Number(page) : undefined,
      limit: limit !== undefined ? Number(limit) : undefined,
    });

    const refreshedPrices = await Promise.all(
      result.items.map((product) => this.pricingService.getDynamicPrice(product.id)),
    );

    return {
      ...result,
      items: result.items.map((product, index) => ({
        ...product,
        dynamicPrice: refreshedPrices[index].dynamicPrice,
      })),
    };
  }

  @Get(":id")
  async getOne(@Param("id", ParseIntPipe) id: number) {
    const product = await this.service.findOne(id);
    if (!product) {
      return null;
    }

    const price = await this.pricingService.getDynamicPrice(id, { registerView: true });
    return {
      ...product,
      dynamicPrice: price.dynamicPrice,
    };
  }

  @Get(":id/share")
  share(
    @Param("id", ParseIntPipe) id: number,
    @Query("recipientEmail") recipientEmail?: string,
  ) {
    return this.service.shareProduct(id, recipientEmail);
  }
}
