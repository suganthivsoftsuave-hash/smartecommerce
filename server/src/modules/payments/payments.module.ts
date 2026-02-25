import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PaymentsController } from "./payments.controller";
import { PaymentsService } from "./payments.service";
import { CartItem } from "../cart/cart-item.entity";
import { Product } from "../products/product.entity";
import { AuthModule } from "../auth/auth.module";
import { AuthGuard } from "../auth/guards/auth.guard";
import { Order } from "../orders/order.entity";
import { OrderItem } from "../orders/order-item.entity";
import { User } from "../auth/user.entity";
import { RolesGuard } from "../auth/guards/roles.guard";
import { OrderTracking } from "../orders/order-tracking.entity";
import { PaymentGatewayService } from "./payment-gateway.service";
import { NotificationService } from "./notification.service";
import { PricingModule } from "../pricing/pricing.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([CartItem, Product, Order, OrderItem, User, OrderTracking]),
    AuthModule,
    PricingModule,
  ],
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    AuthGuard,
    RolesGuard,
    PaymentGatewayService,
    NotificationService,
  ],
})
export class PaymentsModule {}
