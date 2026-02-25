import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from "@nestjs/common";
import { PaymentsService } from "./payments.service";
import { AuthGuard } from "../auth/guards/auth.guard";
import type { AuthRequest } from "../auth/interfaces/auth-request.interface";
import { CheckoutDto } from "./dto/checkout.dto";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { UserRole } from "../auth/enums/user-role.enum";
import { UpdateTrackingDto } from "./dto/update-tracking.dto";

@Controller("payments")
@UseGuards(AuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get("options")
  options() {
    return this.paymentsService.getPaymentOptions();
  }

  @Get("integration-status")
  integrationStatus() {
    return this.paymentsService.getIntegrationStatus();
  }

  @Post("checkout")
  checkout(@Req() req: AuthRequest, @Body() dto: CheckoutDto) {
    return this.paymentsService.checkout(req.user!.id, dto);
  }

  @Get("orders")
  getOrders(@Req() req: AuthRequest) {
    return this.paymentsService.getOrders(req.user!.id);
  }

  @Get("admin/orders")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getAllOrdersForAdmin() {
    return this.paymentsService.getAllOrdersForAdmin();
  }

  @Get("orders/:orderId/tracking")
  getTracking(
    @Req() req: AuthRequest,
    @Param("orderId", ParseIntPipe) orderId: number,
  ) {
    return this.paymentsService.getOrderTracking(orderId, {
      id: req.user!.id,
      role: req.user!.role,
    });
  }

  @Post("admin/orders/:orderId/tracking")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  addTracking(
    @Param("orderId", ParseIntPipe) orderId: number,
    @Body() dto: UpdateTrackingDto,
  ) {
    return this.paymentsService.addTrackingByAdmin(orderId, dto);
  }
}
