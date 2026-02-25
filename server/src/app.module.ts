import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { CacheModule } from "@nestjs/cache-manager";
import { BullModule } from "@nestjs/bull";

import * as redisStore from "cache-manager-redis-store";
import { ProductModule } from './modules/products/product.module';
import { AuthModule } from "./modules/auth/auth.module";
import { CartModule } from "./modules/cart/cart.module";
import { FavoritesModule } from "./modules/favorites/favorites.module";
import { PaymentsModule } from "./modules/payments/payments.module";
import { ReviewsModule } from "./modules/reviews/reviews.module";

import { PricingModule } from "./modules/pricing/pricing.module";
import { JobsModule } from "./modules/jobs/jobs.module";

@Module({
  imports: [
    ConfigModule.forRoot(),

    // MySQL
   TypeOrmModule.forRoot({
  type: "mysql",
  host: "localhost",
  port: 3306,
  username: "root",
  password: "Sugan@488",
  database: "smart_ecommerce",
  autoLoadEntities: true,
  synchronize: false,
}),

    // Redis Cache
    CacheModule.register({
      store: redisStore as any,
      host: "localhost",
      port: 6379,
      ttl: 60,
    }),

    // Bull Queue
    BullModule.forRoot({
      redis: {
        host: "localhost",
        port: 6379,
      },
    }),

    ProductModule,
    AuthModule,
    CartModule,
    FavoritesModule,
    PaymentsModule,
    ReviewsModule,
    PricingModule,
    JobsModule,
  ],
})
export class AppModule {}
