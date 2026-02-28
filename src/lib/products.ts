import {
  collection,
  documentId,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore/lite";
import { db } from "@/lib/firebase";
import type { Product } from "@/lib/types";

const mapProduct = (doc: { id: string; data: () => Record<string, unknown> }): Product => {
  const data = doc.data();
  return {
    id: doc.id,
    name: String(data.name ?? ""),
    slug: String(data.slug ?? ""),
    price: Number(data.price ?? 0),
    compareAtPrice:
      data.compareAtPrice !== undefined ? Number(data.compareAtPrice) : undefined,
    category: String(data.category ?? ""),
    brand: data.brand ? String(data.brand) : undefined,
    images: Array.isArray(data.images) ? (data.images as string[]) : [],
    description: String(data.description ?? ""),
    shippingInfo: data.shippingInfo ? String(data.shippingInfo) : undefined,
    sku: data.sku ? String(data.sku) : undefined,
    colorOptions: Array.isArray(data.colorOptions)
      ? (data.colorOptions as string[])
      : undefined,
    materials: data.materials ? String(data.materials) : undefined,
    careInstructions: data.careInstructions
      ? String(data.careInstructions)
      : undefined,
    features: Array.isArray(data.features)
      ? (data.features as string[])
      : undefined,
    seoTitle: data.seoTitle ? String(data.seoTitle) : undefined,
    seoDescription: data.seoDescription ? String(data.seoDescription) : undefined,
    seoKeywords: Array.isArray(data.seoKeywords)
      ? (data.seoKeywords as string[])
      : undefined,
    ratingAvg: data.ratingAvg !== undefined ? Number(data.ratingAvg) : undefined,
    ratingCount:
      data.ratingCount !== undefined ? Number(data.ratingCount) : undefined,
    featured: Boolean(data.featured ?? false),
    active: Boolean(data.active ?? false),
  };
};

export async function getProductBySlug(slug: string) {
  if (!slug) {
    return null;
  }
  const productsRef = collection(db, "products");
  const q = query(
    productsRef,
    where("slug", "==", slug),
    where("active", "==", true),
    limit(1)
  );
  const snapshot = await getDocs(q);
  if (!snapshot.empty) {
    return mapProduct(snapshot.docs[0]);
  }

  const byIdQuery = query(
    productsRef,
    where(documentId(), "==", slug),
    where("active", "==", true),
    limit(1)
  );
  const byIdSnapshot = await getDocs(byIdQuery);
  if (byIdSnapshot.empty) return null;
  return mapProduct(byIdSnapshot.docs[0]);
}

export async function getFeaturedProducts() {
  const productsRef = collection(db, "products");
  const q = query(
    productsRef,
    where("featured", "==", true),
    where("active", "==", true),
    limit(8)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => mapProduct(doc));
}

export async function getAllProducts() {
  try {
    const productsRef = collection(db, "products");
    const q = query(productsRef, where("active", "==", true), limit(200));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => mapProduct(doc));
  } catch {
    return [];
  }
}
