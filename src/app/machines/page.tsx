import Image from "next/image";
import Link from "next/link";
import { getAllMachines } from "@/lib/machines";

export const revalidate = 300;

export default async function MachinesPage() {
  const machines = await getAllMachines();

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-[32px] bg-slate-950 px-6 py-12 text-white shadow-[var(--shadow-soft)]">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute left-8 top-6 h-32 w-32 rounded-full bg-emerald-400/40 blur-3xl" />
          <div className="absolute right-8 bottom-6 h-40 w-40 rounded-full bg-blue-500/40 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-200">
            Machines
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">
            Recycling Machines
          </h1>
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-300">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span className="text-white">Machines</span>
          </div>
        </div>
      </section>

      <section className="grid gap-8 rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative rounded-[28px] border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-slate-100 p-2 shadow-sm">
          <div className="relative overflow-hidden rounded-[24px] bg-slate-100">
            <Image
              src="/images/machines/setup-page-banner.webp"
              alt="Plastic recycling machinery setup"
              width={720}
              height={520}
              className="h-full w-full object-cover contrast-105 saturate-110"
              priority
            />
          </div>
        </div>
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
            Scalable setups
          </p>
          <h2 className="font-display text-3xl font-semibold text-slate-900">
            Build Your Recycling Line
          </h2>
          <div className="space-y-4 text-sm text-slate-600">
            <p>
              Select from our machine lineup and get project-specific guidance
              for capacity, installation, and operations.
            </p>
            <p>
              We support founders, institutions, and enterprises with setup
              planning and continuous technical support.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white"
          >
            Contact us
          </Link>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Machine Listing
          </h2>
          <span className="text-sm text-slate-500">
            {machines.length} listed
          </span>
        </div>

        {machines.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-sm text-slate-600 shadow-sm">
            No machines are listed yet. Add machines from the admin panel.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {machines.map((machine) => (
              <Link
                key={machine.id}
                href={`/machines/${machine.slug || machine.id}`}
                className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative overflow-hidden rounded-2xl bg-slate-100">
                  <Image
                    src={machine.image || "/placeholder.svg"}
                    alt={machine.name}
                    width={640}
                    height={360}
                    className="h-56 w-full object-cover"
                  />
                </div>
                <h3 className="mt-4 font-display text-2xl font-semibold text-slate-900">
                  {machine.name}
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {machine.shortDescription || "View details and specifications."}
                </p>
                <span className="mt-4 inline-flex rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white">
                  View details
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
