import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Favorite } from "./favorite.entity";
import { Product } from "../products/product.entity";
import { PricingService } from "../pricing/pricing.service";

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite)
    private readonly favoriteRepo: Repository<Favorite>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    private readonly pricingService: PricingService,
  ) {}

  async getUserFavorites(userId: number) {
    return this.favoriteRepo.find({
      where: { userId },
      relations: { product: true },
      order: { id: "DESC" },
    });
  }

  async add(userId: number, productId: number) {
    const product = await this.productRepo.findOneBy({ id: productId });
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const existing = await this.favoriteRepo.findOne({
      where: { userId, productId },
    });

    if (!existing) {
      const favorite = this.favoriteRepo.create({ userId, productId });
      await this.favoriteRepo.save(favorite);
      await this.pricingService.registerSignal(productId, "favorite", 1);
    }

    return this.getUserFavorites(userId);
  }

  async remove(userId: number, productId: number) {
    const existing = await this.favoriteRepo.findOne({
      where: { userId, productId },
    });
    await this.favoriteRepo.delete({ userId, productId });
    if (existing) {
      await this.pricingService.registerSignal(productId, "favorite", -1);
    }
    return this.getUserFavorites(userId);
  }
}
