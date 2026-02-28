import { BROCHURE_DOWNLOAD_URL, CONTACT_EMAIL } from "@/lib/siteConfig";

export default function CartPage() {
  const contactHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    "Project inquiry"
  )}`;

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
      <h1 className="font-display text-3xl font-semibold text-slate-900">
        Direct Checkout Is Not Enabled
      </h1>
      <p className="mt-3 text-sm text-slate-600">
        We now work on inquiry-based orders. Download our brochure and email us
        for pricing, availability, and custom requirements.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={BROCHURE_DOWNLOAD_URL}
          download
          className="rounded-full border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:border-slate-400"
        >
          Download brochure
        </a>
        <a
          href={contactHref}
          className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-strong"
        >
          Contact us
        </a>
      </div>
    </div>
  );
}
