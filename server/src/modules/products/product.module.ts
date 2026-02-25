import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Product } from "./product.entity";
import { ProductService } from "./product.service";
import { ProductController } from "./product.controller";
import { AdminProductController } from "./admin-product.controller";
import { AuthModule } from "../auth/auth.module";
import { AuthGuard } from "../auth/guards/auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { PricingModule } from "../pricing/pricing.module";

@Module({
  imports: [TypeOrmModule.forFeature([Product]), AuthModule, PricingModule],
  providers: [ProductService, AuthGuard, RolesGuard],
  controllers: [ProductController, AdminProductController],
  exports: [ProductService],
})
export class ProductModule {}
