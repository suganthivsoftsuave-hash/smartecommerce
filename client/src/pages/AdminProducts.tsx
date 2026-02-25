import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import {
  useCreateProductMutation,
  useGetProductsQuery,
  useUpdateProductMutation,
} from "../api/productApi";
import type { Product } from "../types/product";

type ProductForm = {
  name: string;
  productType: string;
  basePrice: string;
  stock: string;
  image: string;
  imageUrlsText: string;
};

const defaultForm: ProductForm = {
  name: "",
  productType: "general",
  basePrice: "",
  stock: "",
  image: "",
  imageUrlsText: "",
};

const getErrorMessage = (error: unknown) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error &&
    typeof (error as { data?: { message?: unknown } }).data?.message === "string"
  ) {
    return (error as { data: { message: string } }).data.message;
  }

  return "Request failed";
};

export default function AdminProducts() {
  const userRole = useSelector((state: any) => state.auth.user?.role);
  const isAdmin = userRole === "admin";

  const { data, isLoading, isError } = useGetProductsQuery({ page: 1, limit: 200 });
  const [createProduct, createState] = useCreateProductMutation();
  const [updateProduct, updateState] = useUpdateProductMutation();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductForm>(defaultForm);

  const isSubmitting = createState.isLoading || updateState.isLoading;
  const mutationError = createState.error || updateState.error;

  const title = editingId ? "Update Product" : "Create Product";

  const submitLabel = useMemo(() => {
    if (isSubmitting) {
      return editingId ? "Updating..." : "Creating...";
    }

    return editingId ? "Update" : "Create";
  }, [editingId, isSubmitting]);

  if (!isAdmin) {
    return <p>Admin access required. Login with an admin account.</p>;
  }

  const onChange = (key: keyof ProductForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(defaultForm);
  };

  const onEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      productType: product.productType || "general",
      basePrice: String(product.basePrice),
      stock: String(product.stock),
      image: product.image || "",
      imageUrlsText: (product.imageUrls ?? []).join("\n"),
    });
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const imageUrls = form.imageUrlsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      name: form.name,
      productType: form.productType,
      basePrice: Number(form.basePrice),
      stock: Number(form.stock),
      image: form.image || undefined,
      imageUrls: imageUrls.length ? imageUrls : undefined,
    };

    if (editingId) {
      const response = await updateProduct({ id: editingId, data: payload });
      if ("data" in response) {
        resetForm();
      }
      return;
    }

    const response = await createProduct(payload);
    if ("data" in response) {
      resetForm();
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h1 className="mb-4 text-xl font-bold">{title}</h1>

        <form onSubmit={onSubmit} className="space-y-3">
          <input
            className="w-full rounded-md border border-slate-300 p-2"
            placeholder="Product name"
            value={form.name}
            onChange={(e) => onChange("name", e.target.value)}
            required
          />

          <select
            className="w-full rounded-md border border-slate-300 p-2"
            value={form.productType}
            onChange={(e) => onChange("productType", e.target.value)}
          >
            <option value="general">General</option>
            <option value="electronics">Electronics</option>
            <option value="fashion">Fashion</option>
            <option value="home">Home</option>
            <option value="beauty">Beauty</option>
            <option value="grocery">Grocery</option>
            <option value="sports">Sports</option>
          </select>

          <input
            className="w-full rounded-md border border-slate-300 p-2"
            type="number"
            min={0}
            placeholder="Base price"
            value={form.basePrice}
            onChange={(e) => onChange("basePrice", e.target.value)}
            required
          />

          <input
            className="w-full rounded-md border border-slate-300 p-2"
            type="number"
            min={0}
            placeholder="Stock"
            value={form.stock}
            onChange={(e) => onChange("stock", e.target.value)}
            required
          />

          <input
            className="w-full rounded-md border border-slate-300 p-2"
            placeholder="Primary image URL"
            value={form.image}
            onChange={(e) => onChange("image", e.target.value)}
          />

          <textarea
            className="w-full rounded-md border border-slate-300 p-2"
            rows={4}
            placeholder="Additional image URLs (one per line)"
            value={form.imageUrlsText}
            onChange={(e) => onChange("imageUrlsText", e.target.value)}
          />

          {mutationError && (
            <p className="text-sm text-red-600">{getErrorMessage(mutationError)}</p>
          )}

          <div className="flex gap-2">
            <button
              className="rounded-md bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
              type="submit"
              disabled={isSubmitting}
            >
              {submitLabel}
            </button>

            {editingId && (
              <button
                className="rounded-md border border-slate-300 px-4 py-2"
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-4 text-xl font-bold">Existing Products</h2>

        {isLoading && <p>Loading products...</p>}
        {isError && <p>Unable to fetch products.</p>}

        <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
          {data?.items?.map((product) => (
            <div
              key={product.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
            >
              <div>
                <p className="font-semibold">{product.name}</p>
                <p className="text-sm text-gray-600">
                  {product.productType} | Rs. {product.basePrice} | Stock: {product.stock}
                </p>
              </div>

              <button
                className="rounded-md border border-slate-300 px-3 py-1"
                onClick={() => onEdit(product)}
              >
                Edit
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
