import { Link } from "react-router-dom";
import { skipToken } from "@reduxjs/toolkit/query";
import { useSelector } from "react-redux";
import { useGetFavoritesQuery, useRemoveFavoriteMutation } from "../api/favoritesApi";

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error &&
    typeof (error as { data?: { message?: unknown } }).data?.message === "string"
  ) {
    return (error as { data: { message: string } }).data.message;
  }

  return "Favorites request failed";
};

export default function Favorites() {
  const userId = useSelector((state: any) => state.auth.user?.id) as number | undefined;
  const { data, isLoading, isError } = useGetFavoritesQuery(userId ?? skipToken);
  const [removeFavorite, { isLoading: isRemoving, error }] = useRemoveFavoriteMutation();

  const favorites = data ?? [];

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Favorites</h1>

      {isLoading && <p>Loading favorites...</p>}
      {isError && <p>Unable to load favorites.</p>}
      {favorites.length === 0 && !isLoading && <p>No favorites added yet.</p>}

      {error && <p className="mb-2 text-sm text-red-600">{getErrorMessage(error)}</p>}

      <div className="space-y-3">
        {favorites.map((fav) => (
          <div key={fav.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
            <Link to={`/product/${fav.product.id}`} className="flex items-center gap-3">
              <img
                src={fav.product.image || "https://placehold.co/80x80?text=No+Image"}
                className="h-16 w-16 rounded object-cover"
              />
              <div>
                <p className="font-semibold text-slate-900">{fav.product.name}</p>
                <p className="text-sm text-slate-600">Rs. {Number(fav.product.dynamicPrice ?? fav.product.basePrice).toFixed(2)}</p>
              </div>
            </Link>

            <button
              className="rounded border border-red-200 px-3 py-1 text-red-600"
              disabled={isRemoving}
              onClick={() => userId && removeFavorite({ userId, productId: fav.productId })}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
