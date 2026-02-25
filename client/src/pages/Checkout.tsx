import { skipToken } from "@reduxjs/toolkit/query";
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useGetMeQuery } from "../api/authApi";
import { useGetCartQuery } from "../api/cartApi";
import { useCheckoutMutation, useGetPaymentOptionsQuery } from "../api/paymentsApi";

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error &&
    typeof (error as { data?: { message?: unknown } }).data?.message === "string"
  ) {
    return (error as { data: { message: string } }).data.message;
  }

  return "Checkout failed";
};

export default function Checkout() {
  const userId = useSelector((state: any) => state.auth.user?.id) as number | undefined;
  const { data: options, isLoading, isError } = useGetPaymentOptionsQuery();
  const { data: profile } = useGetMeQuery();
  const { data: cart } = useGetCartQuery(userId ?? skipToken);
  const [checkout, { data: result, isLoading: isCheckingOut, error }] = useCheckoutMutation();

  const [method, setMethod] = useState<"card" | "upi" | "net_banking" | "wallet" | "cod">("upi");
  const [address, setAddress] = useState("");
  const [useSavedAddress, setUseSavedAddress] = useState(true);
  const [cardLast4, setCardLast4] = useState("");
  const [upiId, setUpiId] = useState("");
  const [walletProvider, setWalletProvider] = useState("");
  const [bankCode, setBankCode] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);

  const savedAddress = [
    profile?.details?.addressLine1,
    profile?.details?.addressLine2,
    profile?.details?.city,
    profile?.details?.state,
    profile?.details?.country,
    profile?.details?.postalCode,
  ]
    .filter(Boolean)
    .join(", ");

  const finalAddress = useMemo(() => {
    return useSavedAddress ? savedAddress || "" : address;
  }, [useSavedAddress, savedAddress, address]);

  const fillAddressFromLocation = async () => {
    if (!navigator.geolocation) {
      return;
    }

    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
          );
          const result = await response.json();
          setAddress(result.display_name || "");
          setUseSavedAddress(false);
        } finally {
          setLocationLoading(false);
        }
      },
      () => setLocationLoading(false),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      await checkout({
        method,
        address: finalAddress || undefined,
        cardLast4,
        upiId,
        walletProvider,
        bankCode,
      }).unwrap();
    } catch {
      // handled via mutation error
    }
  };

  return (
    <div className="grid w-full gap-5 lg:grid-cols-[1.2fr,1fr]">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="mb-4 text-2xl font-bold text-slate-900">Checkout</h1>

        {isLoading && <p>Loading payment options...</p>}
        {isError && <p>Unable to load payment options.</p>}

        <form onSubmit={onSubmit} className="space-y-3">
          <select
            className="w-full rounded-md border border-slate-300 p-2"
            value={method}
            onChange={(e) => setMethod(e.target.value as typeof method)}
          >
            {options?.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>

          {method === "upi" && (
            <input
              className="w-full rounded-md border border-slate-300 p-2"
              placeholder="UPI ID (example@bank)"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              required
            />
          )}

          {method === "card" && (
            <input
              className="w-full rounded-md border border-slate-300 p-2"
              placeholder="Last 4 digits of card"
              maxLength={4}
              value={cardLast4}
              onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ""))}
              required
            />
          )}

          {method === "wallet" && (
            <input
              className="w-full rounded-md border border-slate-300 p-2"
              placeholder="Wallet provider (PhonePe/Paytm/etc.)"
              value={walletProvider}
              onChange={(e) => setWalletProvider(e.target.value)}
              required
            />
          )}

          {method === "net_banking" && (
            <input
              className="w-full rounded-md border border-slate-300 p-2"
              placeholder="Bank code (HDFC/ICICI/etc.)"
              value={bankCode}
              onChange={(e) => setBankCode(e.target.value)}
              required
            />
          )}

          <div className="space-y-2 rounded-md border border-slate-200 p-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-800">Delivery Address</p>
              <button
                type="button"
                onClick={fillAddressFromLocation}
                disabled={locationLoading}
                className="rounded-md border border-slate-300 px-2 py-1 text-xs"
              >
                {locationLoading ? "Locating..." : "Use Live Location"}
              </button>
            </div>

            <label className="flex items-start gap-2 text-sm">
              <input
                type="radio"
                checked={useSavedAddress}
                onChange={() => setUseSavedAddress(true)}
                disabled={!savedAddress}
              />
              <span>
                Use profile address
                <span className="ml-1 text-slate-500">
                  {savedAddress || "(No address found in profile)"}
                </span>
              </span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                checked={!useSavedAddress}
                onChange={() => setUseSavedAddress(false)}
              />
              Enter custom address
            </label>
            {!useSavedAddress && (
              <textarea
                className="w-full rounded-md border border-slate-300 p-2"
                rows={3}
                placeholder="Delivery address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            )}
          </div>

          {error && <p className="text-sm text-red-600">{getErrorMessage(error)}</p>}

          <button
            type="submit"
            disabled={isCheckingOut}
            className="rounded-md bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
          >
            {isCheckingOut ? "Placing order..." : "Place Order"}
          </button>
        </form>

        {result && (
          <div className="mt-4 rounded border border-green-300 bg-green-50 p-3 text-sm">
            <p className="font-semibold">{result.message}</p>
            <p>Order ID: {result.orderId}</p>
            <p>Amount: Rs. {result.totalAmount}</p>
            <p>Method: {result.paymentMethod}</p>
            <p>Status: {result.paymentStatus}</p>
            <p>Payment Ref: {result.paymentReference}</p>
            <p>Placed at: {result.placedAt}</p>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-slate-900">Products to Purchase</h2>
        {!cart?.items?.length && <p className="text-sm text-slate-500">Cart is empty.</p>}

        <div className="max-h-[520px] space-y-3 overflow-auto pr-1">
          {cart?.items?.map((item) => (
            <div key={item.id} className="rounded-lg border border-slate-200 p-3">
              <p className="font-medium text-slate-900">{item.product.name}</p>
              <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
              <p className="text-sm text-slate-700">Unit: Rs. {Number(item.unitPrice).toFixed(2)}</p>
              <p className="font-semibold text-green-700">Line Total: Rs. {Number(item.lineTotal).toFixed(2)}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-slate-200 pt-3">
          <p className="text-sm text-slate-600">Items: {cart?.totalItems ?? 0}</p>
          <p className="text-lg font-bold text-slate-900">
            Total: Rs. {Number(cart?.totalAmount ?? 0).toFixed(2)}
          </p>
        </div>
      </div>
    </div>
  );
}
