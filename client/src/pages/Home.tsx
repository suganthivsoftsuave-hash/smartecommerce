import { useEffect, useMemo, useState } from "react";
import { useGetProductsQuery } from "../api/productApi";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const maxPriceLimit = 100000;
  const [q, setQ] = useState("");
  const [productType, setProductType] = useState("all");
  const [sortBy, setSortBy] = useState<"newest" | "priceAsc" | "priceDesc" | "stockDesc">("newest");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(maxPriceLimit);
  const [inStock, setInStock] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 20;

  const filters = useMemo(() => {
    const next: {
      q?: string;
      productType?: string;
      minPrice?: number;
      maxPrice?: number;
      inStock?: boolean;
      sortBy?: "newest" | "priceAsc" | "priceDesc" | "stockDesc";
      page?: number;
      limit?: number;
    } = {};

    if (q.trim()) next.q = q.trim();
    if (productType !== "all") next.productType = productType;
    next.minPrice = minPrice;
    next.maxPrice = maxPrice;
    if (inStock) next.inStock = true;
    next.sortBy = sortBy;
    next.page = page;
    next.limit = limit;

    return next;
  }, [q, productType, minPrice, maxPrice, inStock, sortBy, page]);

  const { data, isLoading, isError } = useGetProductsQuery(filters);

  const products = data?.items ?? [];
  const totalPages = data?.totalPages ?? 1;
  const currentPage = data?.page ?? page;
  const trendingProducts = products.slice(0, 8);
  const budgetProducts = products
    .filter((p) => Number(p.dynamicPrice ?? p.basePrice) <= 1000)
    .slice(0, 8);
  const premiumProducts = products
    .filter((p) => Number(p.dynamicPrice ?? p.basePrice) > 100000)
    .slice(0, 8);
  const almostSoldOutProducts = products.filter((p) => p.stock > 0 && p.stock <= 5).slice(0, 8);
  useEffect(() => {
    setPage(1);
  }, [q, productType, sortBy, minPrice, maxPrice, inStock]);

  useEffect(() => {
    const onScroll = () => {
      const nearBottom =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 180;
      if (nearBottom && currentPage < totalPages) {
        setPage((prev) => prev + 1);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [currentPage, totalPages]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-blue-800 to-cyan-700 p-6 text-white shadow">
        <p className="text-sm uppercase tracking-wider text-cyan-100">ShopSphere</p>
        <h1 className="mt-1 text-3xl font-extrabold">Smart Ecommerce Dashboard</h1>
        <p className="mt-2 text-sm text-cyan-100">Hurry! Grab the best deals now!</p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-5">
        <input
          className="rounded-md border border-slate-300 p-2"
          placeholder="Search products"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className="rounded-md border border-slate-300 p-2"
          value={productType}
          onChange={(e) => setProductType(e.target.value)}
        >
          <option value="all">All Types</option>
          <option value="general">General</option>
          <option value="electronics">Electronics</option>
          <option value="fashion">Fashion</option>
          <option value="home">Home</option>
          <option value="beauty">Beauty</option>
          <option value="grocery">Grocery</option>
          <option value="sports">Sports</option>
        </select>
        <select
          className="rounded-md border border-slate-300 p-2"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
        >
          <option value="newest">Newest</option>
          <option value="priceAsc">Price: Low to High</option>
          <option value="priceDesc">Price: High to Low</option>
          <option value="stockDesc">Most in Stock</option>
        </select>
        <div className="rounded-md border border-slate-300 p-2 md:col-span-2">
          <p className="text-xs text-slate-500">Price Range</p>
          <p className="text-sm font-medium text-slate-700">Rs. {minPrice} - Rs. {maxPrice}</p>
          <input
            className="mt-1 w-full"
            type="range"
            min={0}
            max={maxPriceLimit}
            step={100}
            value={minPrice}
            onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice))}
          />
          <input
            className="w-full"
            type="range"
            min={0}
            max={maxPriceLimit}
            step={100}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice))}
          />
        </div>
        <label className="flex items-center gap-2 p-2">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
          />
          In stock only
        </label>
        <button
          className="rounded-md border border-slate-300 p-2"
          onClick={() => {
            setQ("");
            setProductType("all");
            setSortBy("newest");
            setMinPrice(0);
            setMaxPrice(maxPriceLimit);
            setInStock(false);
            setPage(1);
          }}
        >
          Reset
        </button>
      </div>

      {isLoading && <p>Loading products...</p>}
      {isError && <p>Unable to load products.</p>}
      {!isLoading && !isError && products.length === 0 && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          No products found for current filters.
        </p>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Trending Now</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {trendingProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {budgetProducts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">Budget Picks</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {budgetProducts.map((product) => (
              <ProductCard key={`budget-${product.id}`} product={product} />
            ))}
          </div>
        </section>
      )}

      {premiumProducts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">Premium Collection</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {premiumProducts.map((product) => (
              <ProductCard key={`premium-${product.id}`} product={product} />
            ))}
          </div>
        </section>
      )}

      {almostSoldOutProducts.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-red-700">Almost Sold Out</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {almostSoldOutProducts.map((product) => (
              <ProductCard key={`stock-${product.id}`} product={product} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900">All Products</h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={`all-${product.id}`} product={product} />
          ))}
        </div>
        {currentPage < totalPages && (
          <div className="flex justify-center">
            <button
              type="button"
              className="rounded-md border border-slate-300 px-4 py-2 text-sm"
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next page
            </button>
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(Math.max(0, currentPage - 3), Math.max(0, currentPage - 3) + 7)
              .map((pageNo) => (
                <button
                  key={pageNo}
                  type="button"
                  onClick={() => setPage(pageNo)}
                  className={`rounded-md px-3 py-1 text-sm ${
                    pageNo === currentPage
                      ? "bg-slate-900 text-white"
                      : "border border-slate-300 text-slate-700"
                  }`}
                >
                  {pageNo}
                </button>
              ))}
          </div>
        )}
        <p className="text-center text-sm text-slate-500">
          Page {currentPage} of {totalPages} | Total products: {data?.total ?? 0}
        </p>
      </section>
    </div>
  );
}
