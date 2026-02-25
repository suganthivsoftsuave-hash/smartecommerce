import { Process, Processor } from "@nestjs/bull";
import type { Job } from "bull";

@Processor("pricing")
export class PricingProcessor {
  @Process("recalculate")
  handleJob(job: Job) {
    console.log("Recalculating prices...");
  }
}
