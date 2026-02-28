import {
  collection,
  documentId,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore/lite";
import { db } from "@/lib/firebase";
import type { Machine } from "@/lib/types";

const mapMachine = (doc: {
  id: string;
  data: () => Record<string, unknown>;
}): Machine => {
  const data = doc.data();
  return {
    id: doc.id,
    name: String(data.name ?? ""),
    slug: String(data.slug ?? ""),
    category: String(data.category ?? "Machines"),
    shortDescription: String(data.shortDescription ?? ""),
    description: String(data.description ?? ""),
    image: String(data.image ?? "/placeholder.svg"),
    gallery: Array.isArray(data.gallery) ? (data.gallery as string[]) : undefined,
    featured: Boolean(data.featured ?? false),
    active: Boolean(data.active ?? false),
    seoTitle: data.seoTitle ? String(data.seoTitle) : undefined,
    seoDescription: data.seoDescription ? String(data.seoDescription) : undefined,
    seoKeywords: Array.isArray(data.seoKeywords)
      ? (data.seoKeywords as string[])
      : undefined,
  };
};

export async function getAllMachines() {
  try {
    const machinesRef = collection(db, "machines");
    const q = query(machinesRef, where("active", "==", true), limit(200));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => mapMachine(doc));
  } catch {
    return [];
  }
}

export async function getMachineBySlug(slugOrId: string) {
  if (!slugOrId) return null;
  try {
    const machinesRef = collection(db, "machines");
    const bySlug = query(
      machinesRef,
      where("slug", "==", slugOrId),
      where("active", "==", true),
      limit(1)
    );
    const bySlugSnapshot = await getDocs(bySlug);
    if (!bySlugSnapshot.empty) {
      return mapMachine(bySlugSnapshot.docs[0]);
    }

    const byId = query(
      machinesRef,
      where(documentId(), "==", slugOrId),
      where("active", "==", true),
      limit(1)
    );
    const byIdSnapshot = await getDocs(byId);
    if (byIdSnapshot.empty) return null;
    return mapMachine(byIdSnapshot.docs[0]);
  } catch {
    return null;
  }
}
