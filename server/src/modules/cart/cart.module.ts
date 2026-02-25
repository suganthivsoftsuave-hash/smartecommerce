import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CartController } from "./cart.controller";
import { CartService } from "./cart.service";
import { CartItem } from "./cart-item.entity";
import { Product } from "../products/product.entity";
import { AuthModule } from "../auth/auth.module";
import { AuthGuard } from "../auth/guards/auth.guard";
import { PricingModule } from "../pricing/pricing.module";

@Module({
  imports: [TypeOrmModule.forFeature([CartItem, Product]), AuthModule, PricingModule],
  controllers: [CartController],
  providers: [CartService, AuthGuard],
})
export class CartModule {}
