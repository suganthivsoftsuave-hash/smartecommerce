import { IsEnum, IsOptional, IsString } from "class-validator";

export enum PaymentMethod {
  CARD = "card",
  UPI = "upi",
  NET_BANKING = "net_banking",
  COD = "cod",
  WALLET = "wallet",
}

export class CheckoutDto {
  @IsEnum(PaymentMethod)
  method: PaymentMethod;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  cardLast4?: string;

  @IsOptional()
  @IsString()
  upiId?: string;

  @IsOptional()
  @IsString()
  walletProvider?: string;

  @IsOptional()
  @IsString()
  bankCode?: string;
}
