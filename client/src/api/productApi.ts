import { baseApi } from "./baseApi";
import type { Product } from "../types/product";

export type ProductFilters = {
  q?: string;
  productType?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sortBy?: "newest" | "priceAsc" | "priceDesc" | "stockDesc";
  page?: number;
  limit?: number;
};

export type ProductListResponse = {
  items: Product[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type CreateProductPayload = {
  name: string;
  productType: string;
  basePrice: number;
  stock: number;
  image?: string;
  imageUrls?: string[];
};

export type UpdateProductPayload = Partial<CreateProductPayload>;

export type ShareProductResponse = {
  productId: number;
  shareUrl: string;
  shareText: string;
  shareTargets: {
    whatsapp: string;
    telegram: string;
    facebook: string;
    twitter: string;
    email: string;
  };
  product: Product;
};

export const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<ProductListResponse, ProductFilters | void>({
      query: (params) => ({
        url: "/products",
        params: params ?? undefined,
      }),
      transformResponse: (raw: unknown): ProductListResponse => {
        if (Array.isArray(raw)) {
          const items = raw as Product[];
          return {
            items,
            page: 1,
            limit: items.length || 20,
            total: items.length,
            totalPages: 1,
          };
        }

        if (
          typeof raw === "object" &&
          raw !== null &&
          "items" in raw &&
          Array.isArray((raw as { items: unknown[] }).items)
        ) {
          const typed = raw as Partial<ProductListResponse> & { items: Product[] };
          const page = Number(typed.page ?? 1);
          const limit = Number((typed.limit ?? typed.items.length) || 20);
          const total = Number(typed.total ?? typed.items.length);
          return {
            items: typed.items,
            page: Number.isFinite(page) && page > 0 ? page : 1,
            limit: Number.isFinite(limit) && limit > 0 ? limit : 20,
            total: Number.isFinite(total) && total >= 0 ? total : typed.items.length,
            totalPages: Number(
              typed.totalPages ??
                Math.max(1, Math.ceil((typed.total ?? typed.items.length) / (typed.limit ?? 20))),
            ),
          };
        }

        return {
          items: [],
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 1,
        };
      },
      providesTags: ["Products"],
    }),

    getProductById: builder.query<Product | null, number>({
      query: (id) => `/products/${id}`,
    }),

    getProductShare: builder.query<ShareProductResponse, number>({
      query: (id) => `/products/${id}/share`,
    }),

    createProduct: builder.mutation<Product, CreateProductPayload>({
      query: (body) => ({
        url: "/admin/products",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Products"],
    }),

    updateProduct: builder.mutation<
      Product,
      { id: number; data: UpdateProductPayload }
    >({
      query: ({ id, data }) => ({
        url: `/admin/products/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Products"],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetProductShareQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
} = productApi;
