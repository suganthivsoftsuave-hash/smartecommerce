import { Module } from "@nestjs/common";
import { BullModule } from "@nestjs/bull";
import { PricingProcessor } from "./jobs.pricing.processor";

@Module({
  imports: [
    BullModule.registerQueue({
      name: "pricing",
    }),
  ],
  providers: [PricingProcessor],
})
export class JobsModule {}
