import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";
import { ProductReview } from "./product-review.entity";
import { UpsertReviewDto } from "./dto/upsert-review.dto";
import { Product } from "../products/product.entity";
import { User } from "../auth/user.entity";

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(ProductReview)
    private readonly reviewRepo: Repository<ProductReview>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async getProductReviews(productId: number, page = 1, limit = 10) {
    const product = await this.productRepo.findOneBy({ id: productId });
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const safePage = Math.max(1, page);
    const safeLimit = Math.min(50, Math.max(1, limit));
    const skip = (safePage - 1) * safeLimit;

    const [reviews, totalReviews] = await this.reviewRepo.findAndCount({
      where: { productId },
      order: { createdAt: "DESC" },
      skip,
      take: safeLimit,
    });

    const avgRow = await this.reviewRepo
      .createQueryBuilder("review")
      .select("AVG(review.rating)", "avg")
      .where("review.productId = :productId", { productId })
      .getRawOne<{ avg: string | null }>();

    const userIds = [...new Set(reviews.map((review) => review.userId))];
    const users = userIds.length
      ? await this.userRepo.find({ where: { id: In(userIds) } })
      : [];

    const userMap = new Map(users.map((user) => [user.id, user]));

    const enhanced: Array<
      ProductReview & { user: { id: number; name: string } | null }
    > = reviews.map((review) => {
      const user = userMap.get(review.userId);
      return {
        ...review,
        user: user
          ? {
              id: user.id,
              name: user.name,
            }
          : null,
      };
    });

    return {
      productId,
      averageRating: totalReviews ? Number((Number(avgRow?.avg ?? 0)).toFixed(2)) : 0,
      totalReviews,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(totalReviews / safeLimit)),
      reviews: enhanced,
    };
  }

  async createReview(userId: number, productId: number, dto: UpsertReviewDto) {
    const product = await this.productRepo.findOneBy({ id: productId });
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const review = this.reviewRepo.create({
      userId,
      productId,
      rating: dto.rating,
      comment: dto.comment,
    });

    await this.reviewRepo.save(review);

    return this.getProductReviews(productId, 1, 10);
  }
}
