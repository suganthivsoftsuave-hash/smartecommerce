import { Module } from "@nestjs/common";
import { CacheModule } from "@nestjs/cache-manager";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PricingService } from "./pricing.service";
import { PricingController } from "./pricing.controller";
import { Product } from "../products/product.entity";

@Module({
  imports: [CacheModule.register(), TypeOrmModule.forFeature([Product])],
  providers: [PricingService],
  controllers: [PricingController],
  exports: [PricingService],
})
export class PricingModule {}
