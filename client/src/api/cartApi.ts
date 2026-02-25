import { baseApi } from "./baseApi";
import type { Product } from "../types/product";

export type CartItem = {
  id: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  product: Product;
};

export type CartResponse = {
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
};

export const cartApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCart: builder.query<CartResponse, number>({
      query: (userId) => `/cart/user/${userId}`,
      providesTags: ["Cart"],
    }),

    addCartItem: builder.mutation<
      CartResponse,
      { userId: number; productId: number; quantity: number }
    >({
      query: ({ userId, ...body }) => ({
        url: `/cart/user/${userId}/items`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Cart"],
    }),

    updateCartItem: builder.mutation<
      CartResponse,
      { userId: number; productId: number; quantity: number }
    >({
      query: ({ userId, productId, quantity }) => ({
        url: `/cart/user/${userId}/items/${productId}`,
        method: "PUT",
        body: { quantity },
      }),
      invalidatesTags: ["Cart"],
    }),

    removeCartItem: builder.mutation<CartResponse, { userId: number; productId: number }>({
      query: ({ userId, productId }) => ({
        url: `/cart/user/${userId}/items/${productId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),

    clearCart: builder.mutation<CartResponse, number>({
      query: (userId) => ({
        url: `/cart/user/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Cart"],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
} = cartApi;
