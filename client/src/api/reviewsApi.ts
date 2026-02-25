import { baseApi } from "./baseApi";

export type ProductReview = {
  id: number;
  userId: number;
  productId: number;
  rating: number;
  comment?: string | null;
  createdAt: string;
  user?: {
    id: number;
    name: string;
  } | null;
};

export type ProductReviewSummary = {
  productId: number;
  averageRating: number;
  totalReviews: number;
  page: number;
  limit: number;
  totalPages: number;
  reviews: ProductReview[];
};

export const reviewsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProductReviews: builder.query<
      ProductReviewSummary,
      { productId: number; page?: number; limit?: number }
    >({
      query: ({ productId, page = 1, limit = 5 }) => ({
        url: `/products/${productId}/reviews`,
        params: { page, limit },
      }),
      providesTags: ["Products"],
    }),
    createMyReview: builder.mutation<
      ProductReviewSummary,
      { productId: number; rating: number; comment?: string }
    >({
      query: ({ productId, ...body }) => ({
        url: `/products/${productId}/reviews/me`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Products"],
    }),
  }),
});

export const { useGetProductReviewsQuery, useCreateMyReviewMutation } = reviewsApi;
