import { Controller, Get, Param } from "@nestjs/common";
import { PricingService } from "./pricing.service";

@Controller("pricing")
export class PricingController {
  constructor(private service: PricingService) {}

  @Get(":id")
  getPrice(@Param("id") id: number) {
    return this.service.getDynamicPrice(Number(id));
  }
}
