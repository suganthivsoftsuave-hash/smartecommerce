import { baseApi } from "./baseApi";

export const pricingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDynamicPrice: builder.query<{ dynamicPrice: number }, number>({
      query: (productId) => `/pricing/${productId}`,
      providesTags: ["Pricing"],
    }),
  }),
});

export const { useGetDynamicPriceQuery } = pricingApi;
