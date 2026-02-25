import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  async sendOrderConfirmation(input: {
    toEmail: string;
    customerName: string;
    orderId: number;
    amount: number;
    paymentReference: string;
  }) {
    const provider = (process.env.EMAIL_PROVIDER ?? "log").toLowerCase();

    if (provider === "resend") {
      const apiKey = process.env.RESEND_API_KEY;
      const from = process.env.EMAIL_FROM ?? "Smart Ecommerce <no-reply@smartecommerce.app>";
      if (!apiKey) {
        this.logger.warn("RESEND_API_KEY missing; falling back to log notification");
        return this.logNotification(input);
      }

      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from,
          to: [input.toEmail],
          subject: `Order #${input.orderId} confirmation`,
          html: `<p>Hi ${input.customerName},</p><p>Your order <b>#${input.orderId}</b> is placed successfully.</p><p>Amount: Rs.${input.amount.toFixed(2)}</p><p>Payment Ref: ${input.paymentReference}</p>`,
        }),
      });

      if (!response.ok) {
        const body = await response.text();
        this.logger.error(`Resend email failed: ${response.status} ${body}`);
        return { success: false, provider: "resend", error: body };
      }

      return { success: true, provider: "resend" };
    }

    return this.logNotification(input);
  }

  private logNotification(input: {
    toEmail: string;
    customerName: string;
    orderId: number;
    amount: number;
    paymentReference: string;
  }) {
    this.logger.log(
      `Order confirmation queued/logged for ${input.toEmail} | order ${input.orderId} | amount ${input.amount} | ref ${input.paymentReference}`,
    );
    return { success: true, provider: "log" };
  }
}
