import { skipToken } from "@reduxjs/toolkit/query";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useAddCartItemMutation } from "../api/cartApi";
import {
  useAddFavoriteMutation,
  useGetFavoritesQuery,
  useRemoveFavoriteMutation,
} from "../api/favoritesApi";
import { useGetProductByIdQuery, useGetProductShareQuery } from "../api/productApi";
import { useCreateMyReviewMutation, useGetProductReviewsQuery } from "../api/reviewsApi";
import { useParams } from "react-router-dom";

const STAR = "\u2605";

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error &&
    typeof (error as { data?: { message?: unknown } }).data?.message === "string"
  ) {
    return (error as { data: { message: string } }).data.message;
  }

  return "Unable to process request";
};

export default function ProductDetails() {
  const { id } = useParams();
  const userId = useSelector((state: any) => state.auth.user?.id) as number | undefined;
  const [recipientEmail, setRecipientEmail] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [page, setPage] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const productId = Number(id);
  const queryArg = Number.isNaN(productId) ? skipToken : productId;

  const { data: product, isLoading, isError } = useGetProductByIdQuery(queryArg);
  const { data: shareData } = useGetProductShareQuery(queryArg);
  const { data: favorites } = useGetFavoritesQuery(userId ?? skipToken);
  const { data: reviewData } = useGetProductReviewsQuery(
    Number.isNaN(productId) ? skipToken : { productId, page, limit: 5 },
  );

  const [addCartItem, { isLoading: isAdding, error: addCartError }] = useAddCartItemMutation();
  const [addFavorite, { isLoading: isAddingFavorite, error: addFavoriteError }] =
    useAddFavoriteMutation();
  const [removeFavorite, { isLoading: isRemovingFavorite, error: removeFavoriteError }] =
    useRemoveFavoriteMutation();
  const [createMyReview, { isLoading: isSubmittingReview, error: reviewError }] =
    useCreateMyReviewMutation();

  const isFavorite = useMemo(
    () => Boolean(favorites?.some((item) => item.productId === productId)),
    [favorites, productId],
  );

  const gallery = useMemo(() => {
    if (!product) {
      return [];
    }

    const sources = [
      ...(product.imageUrls ?? []),
      ...(product.image ? [product.image] : []),
    ].filter(Boolean) as string[];

    return [...new Set(sources)];
  }, [product]);

  useEffect(() => {
    setSelectedImage(gallery[0] ?? null);
  }, [gallery]);

  if (Number.isNaN(productId)) {
    return <p>Invalid product id.</p>;
  }
  if (isLoading) {
    return <p>Loading product...</p>;
  }
  if (isError || !product) {
    return <p>Product not found.</p>;
  }

  const basePrice = Number(product.basePrice);
  const displayPrice = Number(product.dynamicPrice ?? product.basePrice);
  const offerPercent =
    basePrice > 0 ? Math.max(0, Math.round(((basePrice - displayPrice) / basePrice) * 100)) : 0;

  const handleAddToCart = async () => {
    if (!userId) {
      return;
    }
    try {
      await addCartItem({ userId, productId: product.id, quantity: 1 }).unwrap();
    } catch {
      // handled via mutation state
    }
  };

  const toggleFavorite = async () => {
    if (!userId) {
      return;
    }
    try {
      if (isFavorite) {
        await removeFavorite({ userId, productId: product.id }).unwrap();
      } else {
        await addFavorite({ userId, productId: product.id }).unwrap();
      }
    } catch {
      // handled via mutation state
    }
  };

  const copyShare = async () => {
    if (!shareData) {
      return;
    }
    await navigator.clipboard.writeText(`${shareData.shareText}\n${shareData.shareUrl}`);
  };

  const submitReview = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userId) {
      return;
    }
    try {
      await createMyReview({ productId: product.id, rating, comment }).unwrap();
      setComment("");
      setPage(1);
    } catch {
      // shown by error state
    }
  };

  return (
    <div className="grid w-full grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
      <div className="grid grid-cols-[84px,1fr] gap-3">
        <div className="h-[420px] overflow-y-auto rounded-lg border border-slate-200 p-2">
          <div className="space-y-2">
            {(gallery.length ? gallery : ["https://placehold.co/600x400?text=No+Image"]).map((img) => (
              <button
                type="button"
                key={img}
                onClick={() => setSelectedImage(img)}
                className={`block w-full overflow-hidden rounded-md border ${
                  selectedImage === img ? "border-slate-900" : "border-slate-200"
                }`}
              >
                <img src={img} alt={product.name} className="h-16 w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <img
          src={selectedImage || "https://placehold.co/600x400?text=No+Image"}
          alt={product.name}
          className="h-[420px] w-full rounded-xl object-cover"
        />
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>
        <p className="text-xs uppercase tracking-wide text-slate-500">{product.productType}</p>
        <p className="text-slate-600">Stock: {product.stock}</p>
        <div className="flex items-center gap-2 text-sm">
          <span className="rounded-full bg-orange-100 px-2 py-1 font-semibold text-orange-700">
            {offerPercent > 0 ? `${offerPercent}% OFF` : "Live Dynamic Price"}
          </span>
          {offerPercent > 0 && (
            <span className="text-slate-500 line-through">Rs. {basePrice.toFixed(2)}</span>
          )}
        </div>
        <p className="text-xl font-semibold text-green-700">Rs. {displayPrice.toFixed(2)}</p>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleAddToCart}
            disabled={isAdding || product.stock <= 0}
            className="rounded-md bg-slate-900 px-6 py-2 text-white disabled:opacity-60"
          >
            {isAdding ? "Adding..." : product.stock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>
          <button
            onClick={toggleFavorite}
            disabled={isAddingFavorite || isRemovingFavorite}
            className="rounded-md border border-slate-300 px-4 py-2"
          >
            {isFavorite ? "Remove Favorite" : "Add Favorite"}
          </button>
          <button onClick={copyShare} className="rounded-md border border-slate-300 px-4 py-2">
            Copy Share
          </button>
        </div>

        {shareData && (
          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
            <p className="font-medium text-slate-700">Share this product</p>
            <p className="break-all text-slate-600">
              URL:{" "}
              <a className="underline" href={shareData.shareUrl} target="_blank" rel="noreferrer">
                {shareData.shareUrl}
              </a>
            </p>
            <div className="flex flex-wrap gap-2">
              <a className="rounded bg-green-600 px-3 py-1 text-white" href={shareData.shareTargets.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
              <a className="rounded bg-sky-600 px-3 py-1 text-white" href={shareData.shareTargets.telegram} target="_blank" rel="noreferrer">Telegram</a>
              <a className="rounded bg-blue-700 px-3 py-1 text-white" href={shareData.shareTargets.facebook} target="_blank" rel="noreferrer">Facebook</a>
              <a className="rounded bg-black px-3 py-1 text-white" href={shareData.shareTargets.twitter} target="_blank" rel="noreferrer">X</a>
            </div>
            <div className="flex gap-2">
              <input
                className="w-full rounded border border-slate-300 p-2"
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="Recipient email (optional)"
              />
              <a
                className="rounded bg-indigo-600 px-3 py-2 text-white"
                href={
                  recipientEmail.trim()
                    ? `mailto:${encodeURIComponent(recipientEmail.trim())}?subject=${encodeURIComponent(
                        `Check this product: ${product.name}`,
                      )}&body=${encodeURIComponent(`${shareData.shareText}\n\n${shareData.shareUrl}`)}`
                    : shareData.shareTargets.email
                }
              >
                Email
              </a>
            </div>
          </div>
        )}

        {(addCartError || addFavoriteError || removeFavoriteError) && (
          <p className="text-sm text-red-600">
            {getErrorMessage(addCartError || addFavoriteError || removeFavoriteError)}
          </p>
        )}

        <div className="mt-4 rounded-xl border border-slate-200 p-4">
          <p className="font-semibold text-slate-900">
            Ratings: {reviewData?.averageRating ?? 0} / 5 ({reviewData?.totalReviews ?? 0} reviews)
          </p>

          <form onSubmit={submitReview} className="mt-3 space-y-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`text-2xl ${star <= rating ? "text-amber-500" : "text-slate-300"}`}
                  aria-label={`Rate ${star} star`}
                >
                  {STAR}
                </button>
              ))}
            </div>
            <textarea
              className="w-full rounded border border-slate-300 p-2"
              rows={2}
              placeholder="Write your feedback"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            {reviewError && <p className="text-sm text-red-600">{getErrorMessage(reviewError)}</p>}
            <button
              className="rounded bg-slate-900 px-3 py-2 text-white disabled:opacity-60"
              disabled={isSubmittingReview}
            >
              {isSubmittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </form>

          <div className="mt-4 space-y-2">
            <p className="text-sm font-semibold text-slate-800">Customer Reviews</p>
            {reviewData?.reviews?.length ? (
              reviewData.reviews.map((review) => (
                <div key={review.id} className="rounded border border-slate-200 p-2 text-sm">
                  <p className="font-medium text-slate-900">
                    {review.user?.name || "User"} - {review.rating}/5
                  </p>
                  <p className="text-amber-500">
                    {STAR.repeat(Math.max(0, Math.min(5, review.rating)))}
                    <span className="text-slate-300">
                      {STAR.repeat(Math.max(0, 5 - Math.max(0, Math.min(5, review.rating))))}
                    </span>
                  </p>
                  <p className="text-slate-600">{review.comment || "No written feedback"}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(review.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No reviews yet.</p>
            )}

            <div className="flex items-center justify-between pt-1 text-sm">
              <button
                type="button"
                className="rounded border border-slate-300 px-3 py-1 disabled:opacity-50"
                disabled={(reviewData?.page ?? 1) <= 1}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              >
                Previous
              </button>
              <p>
                Page {reviewData?.page ?? 1} / {reviewData?.totalPages ?? 1}
              </p>
              <button
                type="button"
                className="rounded border border-slate-300 px-3 py-1 disabled:opacity-50"
                disabled={(reviewData?.page ?? 1) >= (reviewData?.totalPages ?? 1)}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
