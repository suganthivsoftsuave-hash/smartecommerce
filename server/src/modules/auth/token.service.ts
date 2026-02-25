import { Injectable } from "@nestjs/common";
import { createHmac } from "crypto";
import { UserRole } from "./enums/user-role.enum";

type TokenPayload = {
  sub: number;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
};

@Injectable()
export class TokenService {
  private readonly secret =
    process.env.JWT_SECRET ?? "smart-ecommerce-dev-secret";
  private readonly expiresInSeconds = 60 * 60 * 24; // 24h

  sign(payload: {
    sub: number;
    email: string;
    role: UserRole;
  }): string {
    const now = Math.floor(Date.now() / 1000);
    const body: TokenPayload = {
      ...payload,
      iat: now,
      exp: now + this.expiresInSeconds,
    };

    const encodedPayload = Buffer.from(JSON.stringify(body)).toString(
      "base64url",
    );
    const signature = this.createSignature(encodedPayload);
    return `${encodedPayload}.${signature}`;
  }

  verify(token: string): TokenPayload | null {
    const [encodedPayload, providedSignature] = token.split(".");
    if (!encodedPayload || !providedSignature) {
      return null;
    }

    const expectedSignature = this.createSignature(encodedPayload);
    if (providedSignature !== expectedSignature) {
      return null;
    }

    try {
      const payload = JSON.parse(
        Buffer.from(encodedPayload, "base64url").toString("utf-8"),
      ) as TokenPayload;

      const now = Math.floor(Date.now() / 1000);
      if (payload.exp < now) {
        return null;
      }

      return payload;
    } catch {
      return null;
    }
  }

  private createSignature(payload: string): string {
    return createHmac("sha256", this.secret)
      .update(payload)
      .digest("base64url");
  }
}
