import { Link } from "react-router-dom";
import type { Product } from "../types/product";

export default function ProductCard({ product }: { product: Product }) {
  const base = Number(product.basePrice);
  const dynamic = Number(product.dynamicPrice ?? product.basePrice);
  const offerPercent = base > 0 ? Math.max(0, Math.round(((base - dynamic) / base) * 100)) : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <img
        src={product.image || "https://placehold.co/400x300?text=No+Image"}
        alt={product.name}
        className="h-44 w-full rounded-xl object-cover"
      />

      <h2 className="mt-3 font-bold text-slate-900">{product.name}</h2>
      <p className="text-xs uppercase tracking-wide text-slate-500">{product.productType}</p>

      <p className="text-sm text-slate-600">Stock: {product.stock}</p>
      <div className="flex items-center gap-2 text-sm">
        <span className="rounded-full bg-orange-100 px-2 py-0.5 font-semibold text-orange-700">
          {offerPercent > 0 ? `${offerPercent}% OFF` : "Live Dynamic Price"}
        </span>
        {offerPercent > 0 && <span className="text-slate-500 line-through">Rs. {base.toFixed(2)}</span>}
      </div>
      <p className="text-lg font-bold text-green-700">Rs. {dynamic.toFixed(2)}</p>

      <Link
        to={`/product/${product.id}`}
        className="mt-3 block rounded-md bg-slate-900 py-2 text-center text-sm font-medium text-white"
      >
        View
      </Link>
    </div>
  );
}
