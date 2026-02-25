import "reflect-metadata";
import { DataSource } from "typeorm";
import { Product } from "../modules/products/product.entity";
import { User } from "../modules/auth/user.entity";
import { CartItem } from "../modules/cart/cart-item.entity";
import { Favorite } from "../modules/favorites/favorite.entity";
import { Order } from "../modules/orders/order.entity";
import { OrderItem } from "../modules/orders/order-item.entity";
import { UserDetail } from "../modules/auth/user-detail.entity";
import { ProductReview } from "../modules/reviews/product-review.entity";
import { OrderTracking } from "../modules/orders/order-tracking.entity";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: "localhost",
  port: 3306,
  username: "root",
  password: "Sugan@488",
  database: "smart_ecommerce",

  entities: [
    Product,
    User,
    CartItem,
    Favorite,
    Order,
    OrderItem,
    UserDetail,
    ProductReview,
    OrderTracking,
  ],

  migrations: ["src/database/migrations/*.ts"],

  synchronize: false, // IMPORTANT for migrations
});
