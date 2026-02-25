import { Injectable, Inject, NotFoundException } from "@nestjs/common";
import { PricingEngine } from "./pricing.engine";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import type { Cache } from "cache-manager";
import { InjectRepository } from "@nestjs/typeorm";
import { Product } from "../products/product.entity";
import { Repository } from "typeorm";

@Injectable()
export class PricingService {
  private engine = new PricingEngine();
  private readonly signalWeights = {
    view: 2,
    favorite: 4,
    cart: 6,
    purchase: 10,
  } as const;

  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,

    @Inject(CACHE_MANAGER)
    private cacheManager: Cache
  ) {}

  async getDynamicPrice(productId: number, options?: { registerView?: boolean }) {
    const cacheKey = `price_${productId}`;
    const demandKey = `demand_${productId}`;

    const product = await this.productRepo.findOneBy({ id: productId });
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    let demandScore = await this.getDemandScore(demandKey);
    if (options?.registerView) {
      demandScore = await this.updateDemandScore(demandKey, this.signalWeights.view);
    }
    const price = this.engine.calculate(Number(product.basePrice), product.stock, demandScore);

    if (Number(product.dynamicPrice) !== price) {
      await this.productRepo.update(product.id, { dynamicPrice: price });
    }

    const result = { dynamicPrice: price };

    await this.cacheManager.set(
      cacheKey,
      result,
      60
    );

    return result;
  }

  async registerSignal(
    productId: number,
    signal: "view" | "favorite" | "cart" | "purchase",
    quantity = 1,
  ) {
    const product = await this.productRepo.findOneBy({ id: productId });
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const demandKey = `demand_${productId}`;
    const delta = this.signalWeights[signal] * quantity;
    const demandScore = await this.updateDemandScore(demandKey, delta);
    const dynamicPrice = this.engine.calculate(
      Number(product.basePrice),
      product.stock,
      demandScore,
    );

    if (Number(product.dynamicPrice) !== dynamicPrice) {
      await this.productRepo.update(product.id, { dynamicPrice });
    }

    return {
      productId,
      demandScore: Number(demandScore.toFixed(2)),
      dynamicPrice,
    };
  }

  async registerCartDelta(productId: number, quantityDelta: number) {
    if (!quantityDelta) {
      return this.getDynamicPrice(productId);
    }
    return this.registerSignal(productId, "cart", quantityDelta);
  }

  private async getDemandScore(cacheKey: string) {
    const now = Date.now();
    const cached = await this.cacheManager.get<{ score: number; updatedAt: number }>(cacheKey);
    const prevScore = cached?.score ?? 20;
    const prevUpdatedAt = cached?.updatedAt ?? now;

    const elapsedMinutes = Math.max(0, (now - prevUpdatedAt) / (1000 * 60));
    const decayedScore = prevScore * Math.pow(0.985, elapsedMinutes);

    await this.cacheManager.set(
      cacheKey,
      {
        score: decayedScore,
        updatedAt: now,
      },
      60 * 60 * 24,
    );

    return decayedScore;
  }

  private async updateDemandScore(cacheKey: string, delta: number) {
    const now = Date.now();
    const base = await this.getDemandScore(cacheKey);
    const nextScore = Math.max(0, Math.min(100, base + delta));

    await this.cacheManager.set(
      cacheKey,
      {
        score: nextScore,
        updatedAt: now,
      },
      60 * 60 * 24,
    );

    return nextScore;
  }
}
