import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FavoritesController } from "./favorites.controller";
import { FavoritesService } from "./favorites.service";
import { Favorite } from "./favorite.entity";
import { Product } from "../products/product.entity";
import { AuthModule } from "../auth/auth.module";
import { AuthGuard } from "../auth/guards/auth.guard";
import { PricingModule } from "../pricing/pricing.module";

@Module({
  imports: [TypeOrmModule.forFeature([Favorite, Product]), AuthModule, PricingModule],
  controllers: [FavoritesController],
  providers: [FavoritesService, AuthGuard],
})
export class FavoritesModule {}
