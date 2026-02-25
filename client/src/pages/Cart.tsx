import { useClearCartMutation, useGetCartQuery, useRemoveCartItemMutation, useUpdateCartItemMutation } from "../api/cartApi";
import { skipToken } from "@reduxjs/toolkit/query";
import { useSelector } from "react-redux";

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error &&
    typeof (error as { data?: { message?: unknown } }).data?.message === "string"
  ) {
    return (error as { data: { message: string } }).data.message;
  }

  return "Cart request failed";
};

export default function Cart() {
  const userId = useSelector((state: any) => state.auth.user?.id) as number | undefined;
  const { data, isLoading, isError } = useGetCartQuery(userId ?? skipToken);
  const [updateCartItem, updateState] = useUpdateCartItemMutation();
  const [removeCartItem, removeState] = useRemoveCartItemMutation();
  const [clearCart, clearState] = useClearCartMutation();

  const items = data?.items ?? [];

  const onQuantityChange = async (productId: number, quantity: number) => {
    if (!userId) {
      return;
    }
    if (!Number.isFinite(quantity) || quantity < 1) {
      return;
    }

    try {
      await updateCartItem({ userId, productId, quantity }).unwrap();
    } catch {
      // handled by mutation state
    }
  };

  const onRemove = async (productId: number) => {
    if (!userId) {
      return;
    }
    try {
      await removeCartItem({ userId, productId }).unwrap();
    } catch {
      // handled by mutation state
    }
  };

  const onClear = async () => {
    if (!userId) {
      return;
    }
    try {
      await clearCart(userId).unwrap();
    } catch {
      // handled by mutation state
    }
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Cart</h1>
        <button
          onClick={onClear}
          disabled={clearState.isLoading || items.length === 0}
          className="rounded-md border border-slate-300 px-3 py-1 text-sm disabled:opacity-60"
        >
          {clearState.isLoading ? "Clearing..." : "Clear cart"}
        </button>
      </div>

      {isLoading && <p>Loading cart...</p>}
      {isError && <p>Unable to load cart.</p>}
      {items.length === 0 && !isLoading && <p>Your cart is empty.</p>}

      {(updateState.error || removeState.error || clearState.error) && (
        <p className="mb-3 text-sm text-red-600">
          {getErrorMessage(updateState.error || removeState.error || clearState.error)}
        </p>
      )}

      {items.map((item) => (
        <div key={item.id} className="mb-3 flex gap-4 rounded-xl border border-slate-200 p-4">
          <img
            src={item.product.image || "https://placehold.co/120x120?text=No+Image"}
            className="h-20 w-20 rounded object-cover"
          />

          <div className="flex-1">
            <h2>{item.product.name}</h2>
            <p>Rs. {Number(item.unitPrice).toFixed(2)}</p>

            <input
              type="number"
              min={1}
              value={item.quantity}
              onChange={(e) => onQuantityChange(item.productId, Number(e.target.value))}
              className="w-16 rounded border border-slate-300 p-1"
            />
          </div>

          <button
            onClick={() => onRemove(item.productId)}
            className="text-red-600"
            disabled={removeState.isLoading}
          >
            Remove
          </button>
        </div>
      ))}

      <h2 className="text-xl font-bold text-slate-900">Total: Rs. {Number(data?.totalAmount ?? 0).toFixed(2)}</h2>
    </div>
  );
}
