import { useSelector } from "react-redux";
import { useState } from "react";
import { useAddAdminTrackingMutation, useGetAdminOrdersQuery } from "../api/paymentsApi";

export default function AdminOrders() {
  const role = useSelector((state: any) => state.auth.user?.role);
  const isAdmin = role === "admin";
  const { data, isLoading, isError } = useGetAdminOrdersQuery(undefined, {
    skip: !isAdmin,
  });
  const [addTracking, { isLoading: isUpdatingTracking }] = useAddAdminTrackingMutation();
  const [location, setLocation] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<
    "placed" | "confirmed" | "shipped" | "delivered" | "cancelled"
  >("confirmed");

  if (!isAdmin) {
    return <p>Admin access required.</p>;
  }

  const orders = data ?? [];

  return (
    <div className="w-full space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Admin Orders</h1>
      <p className="text-sm text-slate-600">
        All orders placed by users with payment references and line items.
      </p>

      {isLoading && <p>Loading admin orders...</p>}
      {isError && <p>Unable to load admin orders.</p>}
      {!isLoading && orders.length === 0 && <p>No orders available yet.</p>}

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="rounded-xl border border-slate-200 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-slate-900">
                Order #{order.id} - {order.user?.name ?? "Unknown User"}
              </p>
              <span className="rounded bg-slate-100 px-2 py-1 text-xs uppercase tracking-wide text-slate-700">
                {order.status}
              </span>
            </div>

            <p className="text-sm text-slate-600">User Email: {order.user?.email ?? "-"}</p>
            <p className="text-sm text-slate-600">
              Placed: {new Date(order.createdAt).toLocaleString()}
            </p>
            <p className="text-sm text-slate-600">
              Method: {order.paymentMethod} | Ref: {order.paymentReference ?? "-"}
            </p>
            <p className="mt-1 font-semibold text-green-700">
              Total: Rs. {Number(order.totalAmount).toFixed(2)}
            </p>

            <div className="mt-3 space-y-2">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded border border-slate-100 p-2 text-sm"
                >
                  <span>
                    {item.productName} x {item.quantity}
                  </span>
                  <span>Rs. {Number(item.lineTotal).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="mt-3 rounded border border-emerald-200 bg-emerald-50 p-3">
              <p className="mb-2 text-sm font-semibold text-emerald-800">Update Tracking</p>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
                <select
                  className="rounded border border-emerald-200 p-2 text-sm"
                  value={status}
                  onChange={(e) =>
                    setStatus(
                      e.target.value as
                        | "placed"
                        | "confirmed"
                        | "shipped"
                        | "delivered"
                        | "cancelled",
                    )
                  }
                >
                  <option value="placed">Placed</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <input
                  className="rounded border border-emerald-200 p-2 text-sm"
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
                <input
                  className="rounded border border-emerald-200 p-2 text-sm"
                  placeholder="Message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <button
                  className="rounded bg-emerald-700 px-3 py-2 text-sm text-white disabled:opacity-60"
                  disabled={isUpdatingTracking}
                  onClick={() =>
                    addTracking({
                      orderId: order.id,
                      status,
                      location: location || undefined,
                      message: message || undefined,
                    })
                  }
                >
                  {isUpdatingTracking ? "Updating..." : "Push"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
