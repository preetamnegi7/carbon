import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import FeaturedProducts from "@/components/FeaturedProducts";
import InquiryModal from "@/components/InquiryModal";
import ProductDetailInteractive from "@/components/ProductDetailInteractive";
import ProductTabs from "@/components/ProductTabs";
import { getFeaturedProducts, getProductBySlug } from "@/lib/products";

export const dynamic = "force-dynamic";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product not found | The Carbon Fusion",
      description: "The product you are looking for is unavailable.",
    };
  }

  const title = product.seoTitle || `${product.name} | The Carbon Fusion`;
  const description =
    product.seoDescription ||
    (product.description
      ? product.description.split(/\r?\n/)[0]
      : `Explore ${product.name} crafted from recycled composite.`);
  const image = product.images?.[0];

  return {
    title,
    description,
    keywords: product.seoKeywords,
    openGraph: {
      title,
      description,
      images: image ? [{ url: image }] : undefined,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const featuredProducts = await getFeaturedProducts();
  const featured = featuredProducts
    .filter((item) => item.slug !== product.slug)
    .slice(0, 4);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description,
    sku: product.sku,
    brand: {
      "@type": "Brand",
      name: product.brand || "The Carbon Fusion",
    },
  };

  return (
    <div className="space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <div className="space-y-4">
        <Breadcrumbs
          items={[
            { label: "All", href: "/products" },
            { label: product.category || "Products", href: "/products" },
            { label: product.name },
          ]}
        />
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="rounded-full bg-slate-100 px-3 py-1">
            Eco-designed
          </span>
          <span>Quote shared on request</span>
          <span>Ships across India</span>
        </div>
      </div>

      <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ProductDetailInteractive product={product} />
      </section>

      <div className="grid gap-6 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Built for circular living
          </h2>
          <p className="text-sm text-slate-600">
            {product.name} is engineered from reclaimed plastic composites and
            precision molded for long life. Every project supports local
            recycling ecosystems.
          </p>
        </div>
        <div className="grid gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
          <div className="flex items-center justify-between">
            <span>Pricing</span>
            <span className="font-semibold text-slate-900">On request</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Availability</span>
            <span className="font-semibold text-slate-900">Confirmed on inquiry</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Material</span>
            <span className="font-semibold text-slate-900">
              Carbon composite
            </span>
          </div>
          <InquiryModal
            triggerLabel="Connect with us"
            triggerClassName="mt-2 rounded-full bg-primary px-4 py-2 text-center text-sm font-semibold text-white hover:bg-primary-strong"
            productName={product.name}
          />
        </div>
      </div>

      <ProductTabs
        description={product.description}
        shippingInfo={
          product.shippingInfo ||
          "- Detailed specifications in brochure\n- Bulk and customization support available\n- Dispatch timelines shared after inquiry"
        }
      />

      <FeaturedProducts products={featured} />
    </div>
  );
}
