"use client";

import type { Product } from "@/lib/types";
import { BROCHURE_DOWNLOAD_URL, CONTACT_EMAIL } from "@/lib/siteConfig";
import InquiryModal from "@/components/InquiryModal";

type ProductPurchasePanelProps = {
  product: Product;
  onColorSelect?: (color: string) => void;
  selectedColor?: string | null;
};

export default function ProductPurchasePanel({
  product,
  onColorSelect,
  selectedColor,
}: ProductPurchasePanelProps) {
  const contactUrl = `mailto:${CONTACT_EMAIL}`;

  return (
    <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-[var(--shadow-soft)]">
      <div className="space-y-5">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          {product.brand || product.category}
        </span>
        <h1 className="font-display text-3xl font-semibold text-slate-900">
          {product.name}
        </h1>

        <div className="rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Pricing on request
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Share your quantity and project requirement to get a custom quote.
          </p>
        </div>

        <p className="text-sm text-slate-500">
          Download the brochure for full specifications, bulk pricing, and MOQ
          details.
        </p>

        {product.colorOptions && product.colorOptions.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">
              Color {selectedColor ? `: ${selectedColor}` : ""}
            </p>
            <div className="flex flex-wrap gap-2">
              {product.colorOptions.map((color) => {
                const key = color.toLowerCase();
                const isActive = selectedColor?.toLowerCase() === key;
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
                  <button
                    key={color}
                    type="button"
                    onClick={() => onColorSelect?.(color)}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
                      isActive
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-slate-200"
                      style={{ backgroundColor: swatch }}
                    />
                    {color}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid gap-3">
          <a
            href={BROCHURE_DOWNLOAD_URL}
            download
            className="rounded-2xl border border-slate-300 px-4 py-3 text-center text-sm font-semibold text-slate-900 shadow-sm transition hover:border-slate-400"
          >
            Download brochure
          </a>
          <InquiryModal
            triggerLabel="Connect with us"
            triggerClassName="rounded-2xl bg-primary px-4 py-3 text-center text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:bg-primary-strong"
            productName={product.name}
            contextLabel="Share your requirement and we will contact you with the right solution."
          />
          <p className="text-xs text-slate-500">
            For direct email support:{" "}
            <a className="font-semibold text-primary hover:underline" href={contactUrl}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </div>

        <div className="grid gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <div className="flex items-center justify-between">
            <span>Material</span>
            <span className="font-semibold text-slate-900">Recycled composite</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Warranty</span>
            <span className="font-semibold text-slate-900">24 months</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Dispatch</span>
            <span className="font-semibold text-slate-900">48 hours</span>
          </div>
        </div>
      </div>
    </div>
  );
}
