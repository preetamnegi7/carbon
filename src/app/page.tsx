import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getAllProducts, getFeaturedProducts } from "@/lib/products";

const socialTiles = [
  "/images/recycling-in-action/recycling-action-1.jpg",
  "/images/recycling-in-action/recycling-action-2.jpg",
  "/images/recycling-in-action/recycling-action-3.jpg",
  "/images/recycling-in-action/recycling-action-4.jpg",
  "/images/recycling-in-action/recycling-action-5.jpg",
  "/images/recycling-in-action/recycling-action-6.jpg",
];

const projectGallery = [
  "/images/project_3.webp",
  "/images/project_4.webp",
  "/images/project_5.webp",
];

const partners = [
  "/images/partner-logos/waterhaul.avif",
  "/images/partner-logos/market-1893.avif",
  "/images/partner-logos/maritimo-recycling.avif",
  "/images/partner-logos/gross-international-nature.avif",
  "/images/partner-logos/mnnit.avif",
  "/images/partner-logos/shyana.avif",
];

const featureCards = [
  {
    title: "Long lifespan",
    body: "Products that last 10+ years in outdoor conditions.",
    icon: "/images/icons/long-lasting.webp",
  },
  {
    title: "MLP recycling",
    body: "We process multi-layer plastic others cannot.",
    icon: "/images/icons/mlp.webp",
  },
  {
    title: "Global shipping",
    body: "Delivery across India with export-ready packaging.",
    icon: "/images/icons/delivery.webp",
  },
  {
    title: "Unique designs",
    body: "Every piece is crafted to stand apart.",
    icon: "/images/icons/unique-design.webp",
  },
];

const impactStats = [
  {
    value: "90,000+ kg",
    label: "Plastic Waste Recycled",
    icon: "/images/impact/plastic-waste-recycled.avif",
  },
  {
    value: "10,500+ cu. ft",
    label: "Wood Saved",
    icon: "/images/impact/wood-saved.avif",
  },
  {
    value: "2,500+ units",
    label: "Eco-Friendly Products",
    icon: "/images/impact/eco-friendly-products.avif",
  },
];

export default async function Home() {
  const featuredProducts = await getFeaturedProducts();
  const productsToShow =
    featuredProducts.length > 0
      ? featuredProducts
      : (await getAllProducts()).filter((item) => item.active).slice(0, 4);

  return (
    <div className="space-y-16">
      <section className="rounded-[36px] border border-slate-200 bg-white p-8 shadow-[var(--shadow-soft)] lg:p-12 fade-in-up">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Circular materials
            </span>
            <h1 className="font-display text-4xl font-semibold text-slate-900 sm:text-5xl">
              Recycle, reuse, reduce -- design that lives longer.
            </h1>
            <p className="text-base text-slate-600">
              The Carbon Fusion transforms hard-to-recycle plastics into durable
              outdoor furniture, lifestyle products, and clean-energy-ready
              machines.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/products"
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/20"
              >
                Explore recycled products
              </Link>
              <Link
                href="/machines"
                className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700"
              >
                Explore machines
              </Link>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[32px] border border-slate-200 bg-slate-100 glow-hover">
            <Image
              src="/images/recycled-plastic-outdoor-bench.webp"
              alt="Recycled plastic outdoor bench"
              width={720}
              height={480}
              className="h-full w-full object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-slate-900/15 via-transparent to-transparent" />
          </div>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {featureCards.map((item) => (
          <div
            key={item.title}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm card-hover fade-in-up-1"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50">
              <Image
                src={item.icon}
                alt={item.title}
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
            </div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              {item.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm lg:p-10 fade-in-up-1">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
            At carbon fusion
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-slate-900">
            Our Impact So Far
          </h2>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {impactStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center card-hover"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                <Image
                  src={stat.icon}
                  alt={stat.label}
                  width={36}
                  height={36}
                  className="h-9 w-9 object-contain"
                />
              </div>
              <div className="text-2xl font-semibold text-slate-900">
                {stat.value}
              </div>
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6 fade-in-up-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
              Exclusive products
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-slate-900">
              Our Featured Products
            </h2>
          </div>
          <Link
            href="/products"
            className="rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-700"
          >
            Explore all
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {productsToShow.length === 0 ? (
            <p className="text-sm text-slate-500">No products listed yet.</p>
          ) : (
            productsToShow.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm lg:p-10 fade-in-up-2">
        <div className="text-center">
          <h2 className="font-display text-3xl font-semibold text-slate-900">
            Recycling In Action
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Discover how we transform multi-layer plastic into durable,
            eco-friendly products that last for years.
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {socialTiles.map((src, index) => (
            <div
              key={`${src}-${index}`}
              className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-slate-100"
            >
              <Image
                src={src}
                alt="Recycling story"
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm lg:p-12 fade-in-up-2">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <h2 className="font-display text-3xl font-semibold text-slate-900">
              Recycle With Us
            </h2>
            <p className="mt-3 text-sm text-slate-600">
              Installed setups and outcomes for decentralized recycling hubs.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/machines"
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white"
              >
                View machines
              </Link>
              <Link
                href="/contact"
                className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700"
              >
                Partner with us
              </Link>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50 glow-hover">
            <Image
              src="/images/recycling-machines-set.webp"
              alt="Recycling machines"
              width={640}
              height={360}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm lg:p-12 fade-in-up-2">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50 glow-hover">
            <Image
              src="/images/project_2.webp"
              alt="Recycled plastic in hand"
              width={640}
              height={520}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
              Who we are
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-slate-900">
              About Us
            </h2>
            <div className="mt-4 space-y-4 text-sm text-slate-600">
              <p>
                At The Carbon Fusion, we turn plastic waste into high-performance
                recycled products and modular recycling systems for campuses,
                communities, and public spaces.
              </p>
              <p>
                Headquartered in Delhi NCR, our team designs machines that can
                process even multi-layer plastic (MLP), and crafts durable
                furniture that replaces wood and virgin plastic.
              </p>
              <p>
                With innovation, collaboration, and action at our core, we make
                sustainable living practical, profitable, and beautiful.
              </p>
            </div>
            <Link
              href="/about"
              className="mt-5 inline-flex rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white"
            >
              Read more
            </Link>
          </div>
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm lg:p-10 fade-in-up-3">
        <div className="text-center">
          <h2 className="font-display text-3xl font-semibold text-slate-900">
            Projects That Speak Louder
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Installed setups and outcomes that showcase circular innovation.
          </p>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {projectGallery.map((src, index) => (
            <div
              key={`${src}-${index}`}
              className="relative aspect-[4/3] overflow-hidden rounded-[28px] border border-slate-200 bg-slate-100 card-hover"
            >
              <Image src={src} alt="Project" fill className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm lg:p-10 fade-in-up-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
              Our clientele
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-slate-900">
              Partners In Green Innovation
            </h2>
          </div>
          <Link
            href="/contact"
            className="rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-700"
          >
            Join the movement
          </Link>
        </div>
        <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 p-4 mask-fade-x">
          <div className="marquee">
            {[...partners, ...partners].map((src, index) => (
              <div
                key={`${src}-${index}`}
                className="flex h-16 w-40 items-center justify-center rounded-2xl bg-white shadow-sm"
              >
                <Image
                  src={src}
                  alt="Partner logo"
                  width={120}
                  height={60}
                  className="h-10 w-auto object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm lg:p-10 fade-in-up-3">
        <div className="text-center">
          <h2 className="font-display text-3xl font-semibold text-slate-900">
            What Our Community Says
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Rated 5.0 on Google by customers building greener spaces.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
              <span className="text-lg font-semibold text-slate-900">G</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Excellent on Google
              </p>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span className="font-semibold text-slate-900">5.0</span>
                <span className="flex items-center gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <svg
                      key={`rating-star-${index}`}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.53L10 14.9l-4.94 2.84.94-5.53-4-3.9 5.53-.8L10 1.5z" />
                    </svg>
                  ))}
                </span>
              </div>
            </div>
          </div>
          <a
            href="https://www.google.com/search?q=Carbon+Fusion+Noida+reviews"
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white"
          >
            Review us on Google
          </a>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              name: "Vikas Kumar",
              time: "1 month ago",
              quote: "we bought some pots and they are really looking amazing....",
            },
            {
              name: "Pooja Kumari",
              time: "1 month ago",
              quote:
                "I recently tried a few products from Carbon Fusion, and honestly...",
            },
            {
              name: "Kapoor Amit",
              time: "6 days ago",
              quote: "Super duper sir, I love you."
            },
            {
              name: "Monika Mall",
              time: "26 days ago",
              quote:
                "Carbon Fusion, led by a group of innovative engineers, is doing...",
            },
          ].map((quote) => (
            <div
              key={quote.name}
              className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-semibold text-slate-900 shadow-sm">
                  {quote.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {quote.name}
                  </div>
                  <div className="text-xs text-slate-500">{quote.time}</div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, index) => (
                  <svg
                    key={`${quote.name}-star-${index}`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.53L10 14.9l-4.94 2.84.94-5.53-4-3.9 5.53-.8L10 1.5z" />
                  </svg>
                ))}
              </div>
              <p className="mt-3 text-sm text-slate-600">{quote.quote}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
