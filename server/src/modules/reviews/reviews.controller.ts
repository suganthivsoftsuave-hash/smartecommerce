import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ReviewsService } from "./reviews.service";
import { UpsertReviewDto } from "./dto/upsert-review.dto";
import { AuthGuard } from "../auth/guards/auth.guard";
import type { AuthRequest } from "../auth/interfaces/auth-request.interface";

@Controller("products/:productId/reviews")
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  getProductReviews(
    @Param("productId", ParseIntPipe) productId: number,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.reviewsService.getProductReviews(productId, page, limit);
  }

  @Post("me")
  @UseGuards(AuthGuard)
  createMyReview(
    @Req() req: AuthRequest,
    @Param("productId", ParseIntPipe) productId: number,
    @Body() dto: UpsertReviewDto,
  ) {
    return this.reviewsService.createReview(req.user!.id, productId, dto);
  }
}
