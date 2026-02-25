import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CartItem } from "../cart/cart-item.entity";
import { Product } from "../products/product.entity";
import { CheckoutDto, PaymentMethod } from "./dto/checkout.dto";
import { PricingEngine } from "../pricing/pricing.engine";
import { Order } from "../orders/order.entity";
import { OrderItem } from "../orders/order-item.entity";
import { OrderStatus } from "../orders/enums/order-status.enum";
import { User } from "../auth/user.entity";
import { OrderTracking } from "../orders/order-tracking.entity";
import { PaymentGatewayService } from "./payment-gateway.service";
import { NotificationService } from "./notification.service";
import { UpdateTrackingDto } from "./dto/update-tracking.dto";
import { UserRole } from "../auth/enums/user-role.enum";
import { PricingService } from "../pricing/pricing.service";

@Injectable()
export class PaymentsService {
  private readonly pricingEngine = new PricingEngine();

  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepo: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(OrderTracking)
    private readonly orderTrackingRepo: Repository<OrderTracking>,
    private readonly paymentGatewayService: PaymentGatewayService,
    private readonly notificationService: NotificationService,
    private readonly pricingService: PricingService,
  ) {}

  getPaymentOptions() {
    return [
      {
        code: PaymentMethod.CARD,
        label: "Credit / Debit Card",
        requires: ["cardLast4"],
      },
      { code: PaymentMethod.UPI, label: "UPI", requires: ["upiId"] },
      {
        code: PaymentMethod.NET_BANKING,
        label: "Net Banking",
        requires: ["bankCode"],
      },
      {
        code: PaymentMethod.WALLET,
        label: "Wallet",
        requires: ["walletProvider"],
      },
      { code: PaymentMethod.COD, label: "Cash on Delivery", requires: ["address"] },
    ];
  }

  getIntegrationStatus() {
    return {
      paymentProvider: process.env.PAYMENT_PROVIDER ?? "mock",
      razorpayConfigured: Boolean(
        process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET,
      ),
      emailProvider: process.env.EMAIL_PROVIDER ?? "log",
      resendConfigured: Boolean(process.env.RESEND_API_KEY),
    };
  }

  async checkout(userId: number, dto: CheckoutDto) {
    this.validatePaymentDetails(dto);

    const cartItems = await this.cartRepo.find({
      where: { userId },
      relations: { product: true },
    });

    if (cartItems.length === 0) {
      throw new BadRequestException("Cart is empty");
    }

    let totalAmount = 0;
    const orderItems: Array<{
      productId: number;
      productName: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
    }> = [];

    for (const item of cartItems) {
      if (item.product.stock < item.quantity) {
        throw new BadRequestException(
          `Stock not available for productId ${item.productId}`,
        );
      }

      const unitPrice =
        item.product.dynamicPrice !== null && item.product.dynamicPrice !== undefined
          ? Number(item.product.dynamicPrice)
          : this.pricingEngine.calculate(Number(item.product.basePrice), item.product.stock);
      const lineTotal = unitPrice * item.quantity;
      totalAmount += lineTotal;

      orderItems.push({
        productId: item.productId,
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice,
        lineTotal,
      });
    }

    const paymentReference = this.generatePaymentReference(dto.method);
    const paymentIntent = await this.paymentGatewayService.createPaymentIntent({
      method: dto.method,
      amount: totalAmount,
      metadata: {
        userId: String(userId),
      },
    });

    const orderPayload: Partial<Order> = {
      userId,
      totalAmount,
      paymentMethod: dto.method,
      status: OrderStatus.PLACED,
      address: dto.address,
      paymentReference: paymentIntent.gatewayOrderId ?? paymentReference,
    };

    const order = await this.orderRepo.save(this.orderRepo.create(orderPayload));

    await this.orderItemRepo.save(
      orderItems.map((item) =>
        this.orderItemRepo.create({
          orderId: order.id,
          ...item,
        }),
      ),
    );

    await this.orderTrackingRepo.save(
      this.orderTrackingRepo.create({
        orderId: order.id,
        status: OrderStatus.PLACED,
        location: "Warehouse",
        message: "Order has been placed",
      }),
    );

    for (const item of cartItems) {
      const newStock = item.product.stock - item.quantity;
      const newDynamicPrice = this.pricingEngine.calculate(
        Number(item.product.basePrice),
        newStock,
      );

      await this.productRepo.update(item.productId, {
        stock: newStock,
        dynamicPrice: newDynamicPrice,
      });

      await this.pricingService.registerSignal(item.productId, "purchase", item.quantity);
    }

    await this.cartRepo.delete({ userId });

    const user = await this.userRepo.findOneBy({ id: userId });
    if (user) {
      await this.notificationService.sendOrderConfirmation({
        toEmail: user.email,
        customerName: user.name,
        orderId: order.id,
        amount: totalAmount,
        paymentReference: order.paymentReference ?? paymentReference,
      });
    }

    return {
      message: "Order placed successfully",
      orderId: order.id,
      paymentMethod: dto.method,
      paymentStatus:
        dto.method === PaymentMethod.COD ? "pending_verification" : "completed",
      paymentReference: order.paymentReference ?? paymentReference,
      paymentProvider: paymentIntent.provider,
      gatewayOrderId: paymentIntent.gatewayOrderId,
      totalAmount,
      itemsCount: cartItems.length,
      deliveryAddress: dto.address ?? null,
      placedAt: order.createdAt.toISOString(),
    };
  }

  async getOrders(userId: number) {
    const orders = await this.orderRepo.find({
      where: { userId },
      order: { createdAt: "DESC" },
    });

    const response: Array<Order & { items: OrderItem[] }> = [];
    for (const order of orders) {
      const items = await this.orderItemRepo.find({
        where: { orderId: order.id },
      });
      response.push({
        ...order,
        items,
      });
    }

    return response;
  }

  async getAllOrdersForAdmin() {
    const orders = await this.orderRepo.find({
      order: { createdAt: "DESC" },
    });

    const response: Array<Order & { items: OrderItem[]; user: { id: number; name: string; email: string } | null }> = [];
    for (const order of orders) {
      const [items, user] = await Promise.all([
        this.orderItemRepo.find({ where: { orderId: order.id } }),
        this.userRepo.findOneBy({ id: order.userId }),
      ]);

      response.push({
        ...order,
        items,
        user: user
          ? {
              id: user.id,
              name: user.name,
              email: user.email,
            }
          : null,
      });
    }

    return response;
  }

  async getOrderTracking(orderId: number, authUser: { id: number; role: UserRole }) {
    const order = await this.orderRepo.findOneBy({ id: orderId });
    if (!order) {
      throw new BadRequestException("Order not found");
    }

    if (authUser.role !== UserRole.ADMIN && order.userId !== authUser.id) {
      throw new BadRequestException("You are not allowed to view this order tracking");
    }

    const tracking = await this.orderTrackingRepo.find({
      where: { orderId },
      order: { createdAt: "ASC" },
    });

    return {
      orderId,
      currentStatus: order.status,
      tracking,
    };
  }

  async addTrackingByAdmin(orderId: number, dto: UpdateTrackingDto) {
    const order = await this.orderRepo.findOneBy({ id: orderId });
    if (!order) {
      throw new BadRequestException("Order not found");
    }

    order.status = dto.status;
    await this.orderRepo.save(order);

    await this.orderTrackingRepo.save(
      this.orderTrackingRepo.create({
        orderId,
        status: dto.status,
        location: dto.location,
        message: dto.message,
      }),
    );

    return this.getOrderTracking(orderId, { id: order.userId, role: UserRole.ADMIN });
  }

  private validatePaymentDetails(dto: CheckoutDto) {
    if (dto.method === PaymentMethod.CARD && !dto.cardLast4) {
      throw new BadRequestException("cardLast4 is required for card payments");
    }

    if (dto.method === PaymentMethod.UPI && !dto.upiId) {
      throw new BadRequestException("upiId is required for UPI payments");
    }

    if (dto.method === PaymentMethod.NET_BANKING && !dto.bankCode) {
      throw new BadRequestException("bankCode is required for net banking");
    }

    if (dto.method === PaymentMethod.WALLET && !dto.walletProvider) {
      throw new BadRequestException("walletProvider is required for wallet payments");
    }

    if (dto.method === PaymentMethod.COD && !dto.address) {
      throw new BadRequestException("address is required for cash on delivery");
    }
  }

  private generatePaymentReference(method: PaymentMethod) {
    const prefix = method.toUpperCase().replace(/[^A-Z]/g, "");
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  }
}
