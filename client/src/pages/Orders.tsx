import { useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetOrderTrackingQuery, useGetOrdersQuery } from "../api/paymentsApi";

export default function Orders() {
  const { data, isLoading, isError } = useGetOrdersQuery();
  const [trackingOrderId, setTrackingOrderId] = useState<number | null>(null);
  const { data: trackingData } = useGetOrderTrackingQuery(trackingOrderId ?? skipToken);
  const orders = data ?? [];

  return (
    <div className="w-full space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>

      {isLoading && <p>Loading orders...</p>}
      {isError && <p>Unable to load orders.</p>}
      {!isLoading && orders.length === 0 && <p>No orders yet.</p>}

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border border-slate-200 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-slate-900">Order #{order.id}</p>
              <span className="rounded bg-slate-100 px-2 py-1 text-xs uppercase tracking-wide text-slate-700">
                {order.status}
              </span>
            </div>

            <p className="text-sm text-slate-600">Placed: {new Date(order.createdAt).toLocaleString()}</p>
            <p className="text-sm text-slate-600">Payment: {order.paymentMethod}</p>
            <p className="text-sm text-slate-600">Reference: {order.paymentReference ?? "-"}</p>
            <p className="mt-2 font-semibold text-green-700">Total: Rs. {Number(order.totalAmount).toFixed(2)}</p>
            <button
              className="mt-2 rounded border border-slate-300 px-3 py-1 text-sm"
              onClick={() =>
                setTrackingOrderId((prev) => (prev === order.id ? null : order.id))
              }
            >
              {trackingOrderId === order.id ? "Hide Tracking" : "Track Order"}
            </button>

            <div className="mt-3 space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded border border-slate-100 p-2 text-sm">
                  <span>{item.productName} x {item.quantity}</span>
                  <span>Rs. {Number(item.lineTotal).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {trackingOrderId === order.id && (
              <div className="mt-3 rounded border border-blue-200 bg-blue-50 p-3">
                <p className="text-sm font-semibold text-blue-800">Tracking Timeline</p>
                <div className="mt-2 space-y-2">
                  {trackingData?.tracking.map((point) => (
                    <div key={point.id} className="rounded border border-blue-100 bg-white p-2 text-sm">
                      <p className="font-medium uppercase text-blue-700">{point.status}</p>
                      <p className="text-slate-600">{point.message || "-"}</p>
                      <p className="text-slate-500">Location: {point.location || "-"}</p>
                      <p className="text-slate-500">{new Date(point.createdAt).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
