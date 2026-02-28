import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";
import InquiryModal from "@/components/InquiryModal";
import { getMachineBySlug } from "@/lib/machines";

type MachinePageProps = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 300;

export async function generateMetadata({
  params,
}: MachinePageProps): Promise<Metadata> {
  const { slug } = await params;
  const machine = await getMachineBySlug(slug);
  if (!machine) {
    return {
      title: "Machine not found | The Carbon Fusion",
      description: "The machine you are looking for is unavailable.",
    };
  }

  const title = machine.seoTitle || `${machine.name} | The Carbon Fusion`;
  const description =
    machine.seoDescription ||
    machine.shortDescription ||
    "Explore machine details and setup guidance.";

  return {
    title,
    description,
    keywords: machine.seoKeywords,
    openGraph: {
      title,
      description,
      images: machine.image ? [{ url: machine.image }] : undefined,
      type: "website",
    },
  };
}

export default async function MachineDetailPage({ params }: MachinePageProps) {
  const { slug } = await params;
  const machine = await getMachineBySlug(slug);
  if (!machine) {
    notFound();
  }

  const gallery = machine.gallery?.length ? machine.gallery : [machine.image];

  return (
    <div className="space-y-10">
      <Breadcrumbs
        items={[
          { label: "Machines", href: "/machines" },
          { label: machine.name },
        ]}
      />

      <section className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-slate-100">
            <Image
              src={gallery[0] || "/placeholder.svg"}
              alt={machine.name}
              width={960}
              height={640}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          {gallery.length > 1 && (
            <div className="grid gap-3 sm:grid-cols-3">
              {gallery.slice(1, 4).map((item) => (
                <div
                  key={item}
                  className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
                >
                  <Image
                    src={item}
                    alt={`${machine.name} view`}
                    width={360}
                    height={240}
                    className="h-32 w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
            {machine.category || "Machine"}
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-slate-900">
            {machine.name}
          </h1>
          <p className="mt-4 text-sm text-slate-600">
            {machine.shortDescription || machine.description}
          </p>

          <div className="mt-6 grid gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
            <div className="flex items-center justify-between">
              <span>Availability</span>
              <span className="font-semibold text-slate-900">On request</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Installation support</span>
              <span className="font-semibold text-slate-900">Included</span>
            </div>
          </div>

          <div className="mt-6 grid gap-3">
            <InquiryModal
              triggerLabel="Connect with us"
              triggerClassName="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-strong"
              productName={machine.name}
              contextLabel="Share your project details and required capacity."
            />
            <Link
              href="/machines"
              className="rounded-full border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-700"
            >
              Back to machines
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-display text-2xl font-semibold text-slate-900">
          Description
        </h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
          {machine.description || "Detailed description will be updated soon."}
        </p>
      </section>
    </div>
  );
}
