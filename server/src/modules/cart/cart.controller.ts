import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
  UseGuards,
} from "@nestjs/common";
import { CartService } from "./cart.service";
import { AuthGuard } from "../auth/guards/auth.guard";
import { AddCartItemDto } from "./dto/add-cart-item.dto";
import { UpdateCartItemDto } from "./dto/update-cart-item.dto";
import type { AuthRequest } from "../auth/interfaces/auth-request.interface";
import { UserRole } from "../auth/enums/user-role.enum";

@Controller("cart")
@UseGuards(AuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  private resolveTargetUserId(req: AuthRequest, userId: number): number {
    const authUser = req.user!;
    if (authUser.role === UserRole.ADMIN || authUser.id === userId) {
      return userId;
    }
    throw new ForbiddenException("You can access only your own cart");
  }

  @Get()
  getMyCart(@Req() req: AuthRequest) {
    return this.cartService.getUserCart(req.user!.id);
  }

  @Get("user/:userId")
  getUserCartById(
    @Req() req: AuthRequest,
    @Param("userId", ParseIntPipe) userId: number,
  ) {
    return this.cartService.getUserCart(this.resolveTargetUserId(req, userId));
  }

  @Post("items")
  addItem(@Req() req: AuthRequest, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(req.user!.id, dto);
  }

  @Post("user/:userId/items")
  addItemForUser(
    @Req() req: AuthRequest,
    @Param("userId", ParseIntPipe) userId: number,
    @Body() dto: AddCartItemDto,
  ) {
    return this.cartService.addItem(this.resolveTargetUserId(req, userId), dto);
  }

  @Put("items/:productId")
  updateItem(
    @Req() req: AuthRequest,
    @Param("productId", ParseIntPipe) productId: number,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(req.user!.id, productId, dto);
  }

  @Put("user/:userId/items/:productId")
  updateItemForUser(
    @Req() req: AuthRequest,
    @Param("userId", ParseIntPipe) userId: number,
    @Param("productId", ParseIntPipe) productId: number,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(
      this.resolveTargetUserId(req, userId),
      productId,
      dto,
    );
  }

  @Delete("items/:productId")
  removeItem(
    @Req() req: AuthRequest,
    @Param("productId", ParseIntPipe) productId: number,
  ) {
    return this.cartService.removeItem(req.user!.id, productId);
  }

  @Delete("user/:userId/items/:productId")
  removeItemForUser(
    @Req() req: AuthRequest,
    @Param("userId", ParseIntPipe) userId: number,
    @Param("productId", ParseIntPipe) productId: number,
  ) {
    return this.cartService.removeItem(
      this.resolveTargetUserId(req, userId),
      productId,
    );
  }

  @Delete()
  clearCart(@Req() req: AuthRequest) {
    return this.cartService.clearCart(req.user!.id);
  }

  @Delete("user/:userId")
  clearCartForUser(
    @Req() req: AuthRequest,
    @Param("userId", ParseIntPipe) userId: number,
  ) {
    return this.cartService.clearCart(this.resolveTargetUserId(req, userId));
  }
}
