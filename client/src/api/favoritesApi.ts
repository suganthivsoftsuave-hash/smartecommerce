import { baseApi } from "./baseApi";
import type { Product } from "../types/product";

export type FavoriteItem = {
  id: number;
  userId: number;
  productId: number;
  product: Product;
};

export const favoritesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFavorites: builder.query<FavoriteItem[], number>({
      query: (userId) => `/favorites/user/${userId}`,
      providesTags: ["Favorites"],
    }),
    addFavorite: builder.mutation<FavoriteItem[], { userId: number; productId: number }>({
      query: ({ userId, productId }) => ({
        url: `/favorites/user/${userId}/${productId}`,
        method: "POST",
      }),
      invalidatesTags: ["Favorites"],
    }),
    removeFavorite: builder.mutation<FavoriteItem[], { userId: number; productId: number }>({
      query: ({ userId, productId }) => ({
        url: `/favorites/user/${userId}/${productId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Favorites"],
    }),
  }),
});

export const {
  useGetFavoritesQuery,
  useAddFavoriteMutation,
  useRemoveFavoriteMutation,
} = favoritesApi;
