import ProductsListing from "@/components/ProductsListing";
import { getAllProducts } from "@/lib/products";

export const revalidate = 300;

export default async function ProductsPage() {
  const products = await getAllProducts();

  return (
    <div className="space-y-10">
      <ProductsListing products={products} />
    </div>
  );
}
