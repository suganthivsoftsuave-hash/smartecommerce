import { BadRequestException, Injectable } from "@nestjs/common";
import { PaymentMethod } from "./dto/checkout.dto";

@Injectable()
export class PaymentGatewayService {
  async createPaymentIntent(input: {
    method: PaymentMethod;
    amount: number;
    currency?: string;
    metadata?: Record<string, string>;
  }) {
    if (input.method === PaymentMethod.COD) {
      return {
        mode: "cod",
        provider: "none",
        gatewayOrderId: null,
      };
    }

    const provider = (process.env.PAYMENT_PROVIDER ?? "mock").toLowerCase();
    if (provider === "razorpay") {
      return this.createRazorpayOrder(input);
    }

    return {
      mode: "online",
      provider: "mock",
      gatewayOrderId: `MOCK_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    };
  }

  private async createRazorpayOrder(input: {
    amount: number;
    currency?: string;
    metadata?: Record<string, string>;
  }) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      throw new BadRequestException("Razorpay credentials are not configured");
    }

    const amountInPaise = Math.round(input.amount * 100);
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: input.currency ?? "INR",
        receipt: `ORD_${Date.now()}`,
        notes: input.metadata ?? {},
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new BadRequestException(
        `Razorpay order creation failed: ${response.status} ${text}`,
      );
    }

    const data = (await response.json()) as { id: string };
    return {
      mode: "online",
      provider: "razorpay",
      gatewayOrderId: data.id,
      keyId,
    };
  }
}
