import { Injectable } from "@nestjs/common";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

@Injectable()
export class PasswordService {
  hash(plain: string): string {
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(plain, salt, 64).toString("hex");
    return `${salt}:${hash}`;
  }

  compare(plain: string, stored: string): boolean {
    const [salt, hash] = stored.split(":");
    if (!salt || !hash) {
      return false;
    }

    const hashedBuffer = Buffer.from(hash, "hex");
    const plainBuffer = scryptSync(plain, salt, 64);
    if (hashedBuffer.length !== plainBuffer.length) {
      return false;
    }

    return timingSafeEqual(hashedBuffer, plainBuffer);
  }
}
