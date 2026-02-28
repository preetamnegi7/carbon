"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import InquiryModal from "@/components/InquiryModal";

export default function ProductCard({ product }: { product: Product }) {
  const detailHref = `/products/${product.slug || product.id}`;

  return (
    <div className="group">
      <Link href={detailHref}>
        <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M20.4 4.6c-1.7-1.7-4.5-1.7-6.2 0L12 6.8l-2.2-2.2c-1.7-1.7-4.5-1.7-6.2 0-1.7 1.7-1.7 4.5 0 6.2l2.2 2.2L12 20l6.4-6.4 2.2-2.2c1.7-1.7 1.7-4.5 0-6.2Z" />
            </svg>
          </div>
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100">
            <Image
              src={product.images?.[0] || "/placeholder.svg"}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 240px, (min-width: 640px) 45vw, 90vw"
              className="object-contain transition duration-300 group-hover:scale-105"
            />
          </div>
        </div>
        <div className="mt-3 space-y-2">
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">
            {product.name}
          </h3>
          {product.colorOptions && product.colorOptions.length > 0 && (
            <div className="flex items-center gap-1">
              {product.colorOptions.slice(0, 4).map((color) => {
                const key = color.toLowerCase();
                const swatchMap: Record<string, string> = {
                  black: "#111827",
                  white: "#ffffff",
                  grey: "#94a3b8",
                  gray: "#94a3b8",
                  blue: "#2563eb",
                  green: "#16a34a",
                  yellow: "#facc15",
                  orange: "#f97316",
                  red: "#ef4444",
                  purple: "#a855f7",
                  pink: "#ec4899",
                  brown: "#a16207",
                  teal: "#14b8a6",
                };
                const swatch = swatchMap[key] || "#e2e8f0";
                return (
                  <span
                    key={color}
                    className="h-3 w-3 rounded-full border border-slate-200"
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </div>
          )}
          <p className="text-sm font-semibold text-primary">Connect with us for pricing</p>
        </div>
      </Link>
      <div className="mt-2">
        <InquiryModal
          triggerLabel="Connect with us"
          triggerClassName="w-full rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:border-slate-300"
          productName={product.name}
        />
      </div>
    </div>
  );
}
