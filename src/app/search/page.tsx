import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getAllMachines } from "@/lib/machines";
import { getAllProducts } from "@/lib/products";

type SearchPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    category?: string | string[];
  }>;
};

const normalizeParam = (value?: string | string[]) => {
  if (Array.isArray(value)) return value[0] || "";
  return value || "";
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const queryTerm = normalizeParam(params.q).toLowerCase().trim();
  const category = normalizeParam(params.category).trim();

  const [products, machines] = await Promise.all([getAllProducts(), getAllMachines()]);

  const filteredProducts = products.filter((product) => {
    const matchesQuery = queryTerm
      ? product.name.toLowerCase().includes(queryTerm) ||
        product.category.toLowerCase().includes(queryTerm) ||
        product.description.toLowerCase().includes(queryTerm)
      : true;
    const matchesCategory = category
      ? product.category.toLowerCase() === category.toLowerCase()
      : true;
    return matchesQuery && matchesCategory;
  });

  const filteredMachines = machines.filter((machine) => {
    const matchesQuery = queryTerm
      ? machine.name.toLowerCase().includes(queryTerm) ||
        (machine.description || "").toLowerCase().includes(queryTerm)
      : true;
    const matchesCategory = category
      ? machine.category.toLowerCase() === category.toLowerCase()
      : true;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="space-y-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="font-display text-3xl font-semibold text-slate-900">
          Search results
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Showing results for &quot;{queryTerm || "All"}&quot;{" "}
          {category && `in ${category}`}.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Products</h2>
        {filteredProducts.length === 0 ? (
          <p className="text-sm text-slate-500">No products found.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Machines</h2>
        {filteredMachines.length === 0 ? (
          <p className="text-sm text-slate-500">No machines found.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredMachines.map((machine) => (
              <Link
                key={machine.id}
                href={`/machines/${machine.slug || machine.id}`}
                className="rounded-2xl border border-slate-200 bg-white p-4 text-sm font-semibold text-slate-900 shadow-sm"
              >
                {machine.name}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
