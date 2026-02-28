"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "name-desc", label: "Name: Z to A" },
];

const perPageOptions = [12, 16, 24];

type ProductsListingProps = {
  products: Product[];
};

export default function ProductsListing({ products }: ProductsListingProps) {
  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((product) => {
      if (product.category) set.add(product.category);
    });
    return ["All", ...Array.from(set).sort()];
  }, [products]);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [availability, setAvailability] = useState<"in" | "out" | "all">("in");
  const [sort, setSort] = useState("featured");
  const [perPage, setPerPage] = useState(perPageOptions[0]);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "compact">("grid");

  const filtered = useMemo(() => {
    const lower = query.trim().toLowerCase();
    let result = products.filter((product) => {
      const matchesQuery = lower
        ? product.name.toLowerCase().includes(lower) ||
          product.category.toLowerCase().includes(lower) ||
          (product.brand || "").toLowerCase().includes(lower)
        : true;
      const matchesCategory = category === "All" ? true : product.category === category;
      const matchesAvailability =
        availability === "all"
          ? true
          : availability === "in"
          ? product.active
          : !product.active;
      return matchesQuery && matchesCategory && matchesAvailability;
    });

    switch (sort) {
      case "name-asc":
        result = result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-desc":
        result = result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "newest":
        result = result.sort((a, b) => (b.id > a.id ? 1 : -1));
        break;
      case "featured":
      default:
        result = result.sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
    }

    return result;
  }, [products, query, category, availability, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const clampedPage = Math.min(page, totalPages);
  const start = (clampedPage - 1) * perPage;
  const pageItems = filtered.slice(start, start + perPage);

  const topPicks = useMemo(
    () => products.filter((product) => product.featured).slice(0, 4),
    [products]
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Availability</h3>
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="availability"
                checked={availability === "in"}
                onChange={() => setAvailability("in")}
              />
              In stock
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="availability"
                checked={availability === "out"}
                onChange={() => setAvailability("out")}
              />
              Out of stock
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="availability"
                checked={availability === "all"}
                onChange={() => setAvailability("all")}
              />
              All
            </label>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Categories</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  category === cat
                    ? "bg-primary text-white"
                    : "border border-slate-200 text-slate-600"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Top Picks</h3>
          <div className="mt-4 space-y-3">
            {topPicks.length === 0 ? (
              <p className="text-xs text-slate-500">No featured products.</p>
            ) : (
              topPicks.map((product) => (
                <div key={product.id} className="text-sm text-slate-700">
                  <div className="font-semibold text-slate-900">{product.name}</div>
                  <div className="text-xs text-primary">Connect with us for pricing</div>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>

      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500">
              Showing {pageItems.length} of {filtered.length} results
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-900">
              Products
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              placeholder="Search products"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm"
            />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              value={perPage}
              onChange={(event) => setPerPage(Number(event.target.value))}
              className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              {perPageOptions.map((option) => (
                <option key={option} value={option}>
                  {option} / page
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setView("grid")}
                className={`rounded-full border px-3 py-2 text-xs font-semibold ${
                  view === "grid"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                Grid
              </button>
              <button
                type="button"
                onClick={() => setView("compact")}
                className={`rounded-full border px-3 py-2 text-xs font-semibold ${
                  view === "compact"
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                Compact
              </button>
            </div>
          </div>
        </div>

        <div
          className={`grid gap-6 ${
            view === "grid"
              ? "sm:grid-cols-2 lg:grid-cols-3"
              : "sm:grid-cols-2 lg:grid-cols-4"
          }`}
        >
          {pageItems.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"
          >
            Prev
          </button>
          <span className="text-xs text-slate-500">
            Page {clampedPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}
