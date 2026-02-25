import { IsEnum, IsOptional, IsString } from "class-validator";
import { OrderStatus } from "../../orders/enums/order-status.enum";

export class UpdateTrackingDto {
  @IsEnum(OrderStatus)
  status: OrderStatus;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  message?: string;
}
