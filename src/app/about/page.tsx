import Image from "next/image";
import Link from "next/link";

const focusCards = [
  {
    title: "Our Focus",
    body:
      "We recycle the unrecyclable, especially multi-layer plastic (MLP), and transform waste into durable products that drive sustainability.",
    accent: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Our Mission",
    body:
      "We deliver innovative recycling solutions that reduce plastic waste, empower communities, and make green growth practical.",
    accent: "bg-sky-50 text-sky-700",
  },
  {
    title: "Our Vision",
    body:
      "A world where plastic waste becomes a valuable resource and every city can build a circular economy.",
    accent: "bg-indigo-50 text-indigo-700",
  },
];

export default function AboutPage() {
  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-[32px] bg-slate-950 px-6 py-12 text-white shadow-[var(--shadow-soft)]">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute left-8 top-6 h-32 w-32 rounded-full bg-emerald-400/40 blur-3xl" />
          <div className="absolute right-8 bottom-6 h-40 w-40 rounded-full bg-blue-500/40 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-200">
            About Us
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">
            Crafting the future with waste
          </h1>
          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-300">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span className="text-white">About Us</span>
          </div>
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-center font-display text-3xl font-semibold text-slate-900">
          Crafting The Future With Waste
        </h2>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        {focusCards.map((card) => (
          <div
            key={card.title}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm card-hover"
          >
            <div
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${card.accent}`}
            >
              {card.title}
            </div>
            <p className="mt-4 text-sm text-slate-600">{card.body}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-8 rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50">
          <Image
            src="/images/about/Plastic_Recycling.webp"
            alt="Plastic recycling"
            width={720}
            height={720}
            className="h-full w-full object-cover"
            priority
          />
        </div>
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
            Who we are
          </p>
          <h2 className="font-display text-3xl font-semibold text-slate-900">
            Shaping a cleaner future
          </h2>
          <div className="space-y-4 text-sm text-slate-600">
            <p>
              We are The Carbon Fusion, on a mission to reshape how India tackles
              plastic waste. Based in Delhi NCR, we design high-performance
              plastic recycling machines for both small-scale businesses and
              large-scale operations.
            </p>
            <p>
              Founded by nature-loving professionals, we build machines that can
              process the toughest plastics, including multi-layer packaging
              (MLPs). Beyond machinery, we help communities turn waste into
              durable, eco-friendly products that replace wood, metal, and
              virgin plastic.
            </p>
            <p>
              Our goal is to make recycling accessible, efficient, and
              profitable, while driving a plastic-free, sustainable future.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white"
          >
            Enquire here
          </Link>
        </div>
      </section>
    </div>
  );
}
