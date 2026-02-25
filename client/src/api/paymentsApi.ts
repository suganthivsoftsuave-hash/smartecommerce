import { baseApi } from "./baseApi";

export type PaymentMethod = "card" | "upi" | "net_banking" | "wallet" | "cod";

export type PaymentOption = {
  code: PaymentMethod;
  label: string;
  requires: string[];
};

export type CheckoutPayload = {
  method: PaymentMethod;
  address?: string;
  cardLast4?: string;
  upiId?: string;
  walletProvider?: string;
  bankCode?: string;
};

export type CheckoutResponse = {
  message: string;
  orderId: number;
  paymentMethod: PaymentMethod;
  paymentStatus: "pending_verification" | "completed";
  paymentReference: string;
  paymentProvider?: string;
  gatewayOrderId?: string | null;
  totalAmount: number;
  itemsCount: number;
  deliveryAddress: string | null;
  placedAt: string;
};

export type OrderItem = {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
};

export type OrderHistory = {
  id: number;
  userId: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: string;
  address: string | null;
  paymentReference: string | null;
  createdAt: string;
  items: OrderItem[];
};

export type AdminOrderHistory = OrderHistory & {
  user: {
    id: number;
    name: string;
    email: string;
  } | null;
};

export type TrackingPoint = {
  id: number;
  orderId: number;
  status: string;
  location?: string | null;
  message?: string | null;
  createdAt: string;
};

export type OrderTrackingResponse = {
  orderId: number;
  currentStatus: string;
  tracking: TrackingPoint[];
};

export type UpdateTrackingPayload = {
  orderId: number;
  status: "placed" | "confirmed" | "shipped" | "delivered" | "cancelled";
  location?: string;
  message?: string;
};

export const paymentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPaymentOptions: builder.query<PaymentOption[], void>({
      query: () => "/payments/options",
      providesTags: ["Payments"],
    }),
    checkout: builder.mutation<CheckoutResponse, CheckoutPayload>({
      query: (body) => ({
        url: "/payments/checkout",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Cart", "Products", "Payments"],
    }),
    getOrders: builder.query<OrderHistory[], void>({
      query: () => "/payments/orders",
      providesTags: ["Payments"],
    }),
    getAdminOrders: builder.query<AdminOrderHistory[], void>({
      query: () => "/payments/admin/orders",
      providesTags: ["Payments"],
    }),
    getOrderTracking: builder.query<OrderTrackingResponse, number>({
      query: (orderId) => `/payments/orders/${orderId}/tracking`,
      providesTags: ["Payments"],
    }),
    addAdminTracking: builder.mutation<OrderTrackingResponse, UpdateTrackingPayload>({
      query: ({ orderId, ...body }) => ({
        url: `/payments/admin/orders/${orderId}/tracking`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Payments"],
    }),
  }),
});

export const {
  useGetPaymentOptionsQuery,
  useCheckoutMutation,
  useGetOrdersQuery,
  useGetAdminOrdersQuery,
  useGetOrderTrackingQuery,
  useAddAdminTrackingMutation,
} = paymentsApi;
