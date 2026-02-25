import {
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { FavoritesService } from "./favorites.service";
import { AuthGuard } from "../auth/guards/auth.guard";
import type { AuthRequest } from "../auth/interfaces/auth-request.interface";
import { UserRole } from "../auth/enums/user-role.enum";

@Controller("favorites")
@UseGuards(AuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  private resolveTargetUserId(req: AuthRequest, userId: number): number {
    const authUser = req.user!;
    if (authUser.role === UserRole.ADMIN || authUser.id === userId) {
      return userId;
    }
    throw new ForbiddenException("You can access only your own favorites");
  }

  @Get()
  getMine(@Req() req: AuthRequest) {
    return this.favoritesService.getUserFavorites(req.user!.id);
  }

  @Get("user/:userId")
  getByUserId(
    @Req() req: AuthRequest,
    @Param("userId", ParseIntPipe) userId: number,
  ) {
    return this.favoritesService.getUserFavorites(
      this.resolveTargetUserId(req, userId),
    );
  }

  @Post(":productId")
  add(
    @Req() req: AuthRequest,
    @Param("productId", ParseIntPipe) productId: number,
  ) {
    return this.favoritesService.add(req.user!.id, productId);
  }

  @Post("user/:userId/:productId")
  addForUser(
    @Req() req: AuthRequest,
    @Param("userId", ParseIntPipe) userId: number,
    @Param("productId", ParseIntPipe) productId: number,
  ) {
    return this.favoritesService.add(
      this.resolveTargetUserId(req, userId),
      productId,
    );
  }

  @Delete(":productId")
  remove(
    @Req() req: AuthRequest,
    @Param("productId", ParseIntPipe) productId: number,
  ) {
    return this.favoritesService.remove(req.user!.id, productId);
  }

  @Delete("user/:userId/:productId")
  removeForUser(
    @Req() req: AuthRequest,
    @Param("userId", ParseIntPipe) userId: number,
    @Param("productId", ParseIntPipe) productId: number,
  ) {
    return this.favoritesService.remove(
      this.resolveTargetUserId(req, userId),
      productId,
    );
  }
}
