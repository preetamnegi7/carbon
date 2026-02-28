"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore/lite";
import { useAuth } from "@/hooks/useAuth";
import { BROCHURE_DOWNLOAD_URL } from "@/lib/siteConfig";
import { db } from "@/lib/firebase";
import type { Product } from "@/lib/types";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

type FormState = {
  name: string;
  slug: string;
  price: string;
  compareAtPrice: string;
  category: string;
  brand: string;
  images: string[];
  description: string;
  shippingInfo: string;
  featured: boolean;
  active: boolean;
  sku: string;
  colorOptions: string;
  materials: string;
  careInstructions: string;
  features: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
};

const emptyForm: FormState = {
  name: "",
  slug: "",
  price: "",
  compareAtPrice: "",
  category: "",
  brand: "",
  images: [],
  description: "",
  shippingInfo: "",
  featured: false,
  active: true,
  sku: "",
  colorOptions: "",
  materials: "",
  careInstructions: "",
  features: "",
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
};

const categoryOptions = ["Furniture", "Lifestyle", "Machines", "Accessories"];

export default function AdminPage() {
  const router = useRouter();
  const { user, loading, isAdmin } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [busy, setBusy] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [listQuery, setListQuery] = useState("");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [brochureUploading, setBrochureUploading] = useState(false);
  const [brochureStatus, setBrochureStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
    if (!loading && user && !isAdmin) {
      router.replace("/");
    }
  }, [loading, user, isAdmin, router]);

  const loadProducts = useCallback(async () => {
    setBusy(true);
    try {
      const ref = collection(db, "products");
      const snapshot = await getDocs(query(ref, limit(300)));
      const data = snapshot.docs.map((item) => {
        const raw = item.data();
        return {
          id: item.id,
          name: String(raw.name ?? ""),
          slug: String(raw.slug ?? ""),
          price: Number(raw.price ?? 0),
          compareAtPrice:
            raw.compareAtPrice !== undefined
              ? Number(raw.compareAtPrice)
              : undefined,
          category: String(raw.category ?? ""),
          brand: raw.brand ? String(raw.brand) : undefined,
          images: Array.isArray(raw.images) ? (raw.images as string[]) : [],
          description: String(raw.description ?? ""),
          shippingInfo: raw.shippingInfo ? String(raw.shippingInfo) : undefined,
          featured: Boolean(raw.featured ?? false),
          active: Boolean(raw.active ?? false),
          sku: raw.sku ? String(raw.sku) : undefined,
          colorOptions: Array.isArray(raw.colorOptions)
            ? (raw.colorOptions as string[])
            : undefined,
          materials: raw.materials ? String(raw.materials) : undefined,
          careInstructions: raw.careInstructions
            ? String(raw.careInstructions)
            : undefined,
          features: Array.isArray(raw.features) ? (raw.features as string[]) : undefined,
          seoTitle: raw.seoTitle ? String(raw.seoTitle) : undefined,
          seoDescription: raw.seoDescription ? String(raw.seoDescription) : undefined,
          seoKeywords: Array.isArray(raw.seoKeywords)
            ? (raw.seoKeywords as string[])
            : undefined,
        } as Product;
      });
      setProducts(data);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (user && isAdmin) {
      loadProducts();
    }
  }, [user, isAdmin, loadProducts]);

  useEffect(() => {
    if (!slugTouched) {
      setForm((prev) => ({ ...prev, slug: slugify(prev.name) }));
    }
  }, [form.name, slugTouched]);

  const stats = useMemo(
    () => ({
      total: products.length,
      active: products.filter((item) => item.active).length,
      featured: products.filter((item) => item.featured).length,
    }),
    [products]
  );

  const visibleProducts = useMemo(() => {
    const needle = listQuery.trim().toLowerCase();
    if (!needle) return products;
    return products.filter((item) => {
      return (
        item.name.toLowerCase().includes(needle) ||
        item.slug.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle)
      );
    });
  }, [products, listQuery]);

  const resetForm = () => {
    setForm(emptyForm);
    setSlugTouched(false);
    setEditingId(null);
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setStatus(null);
    try {
      const data = new FormData();
      Array.from(files).forEach((file) => data.append("files", file));
      const response = await fetch("/api/upload", {
        method: "POST",
        body: data,
      });
      if (!response.ok) throw new Error("Upload failed.");
      const result = (await response.json()) as { files: string[] };
      setForm((prev) => ({ ...prev, images: [...prev.images, ...result.files] }));
    } catch (err) {
      setStatus((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setSlugTouched(true);
    setForm({
      name: product.name || "",
      slug: product.slug || "",
      price: product.price ? String(product.price) : "",
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : "",
      category: product.category || "",
      brand: product.brand || "",
      images: product.images || [],
      description: product.description || "",
      shippingInfo: product.shippingInfo || "",
      featured: Boolean(product.featured),
      active: product.active,
      sku: product.sku || "",
      colorOptions: product.colorOptions?.join(", ") || "",
      materials: product.materials || "",
      careInstructions: product.careInstructions || "",
      features: product.features?.join("\n") || "",
      seoTitle: product.seoTitle || "",
      seoDescription: product.seoDescription || "",
      seoKeywords: product.seoKeywords?.join(", ") || "",
    });
    setStatus(`Editing "${product.name}"`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (product: Product) => {
    const ok = window.confirm(`Delete "${product.name}"? This cannot be undone.`);
    if (!ok) return;
    try {
      await deleteDoc(doc(db, "products", product.id));
      if (editingId === product.id) {
        resetForm();
      }
      setStatus("Product deleted.");
      await loadProducts();
    } catch (err) {
      setStatus((err as Error).message);
    }
  };

  const toggleActive = async (productId: string, nextActive: boolean) => {
    try {
      await updateDoc(doc(db, "products", productId), {
        active: nextActive,
        updatedAt: serverTimestamp(),
      });
      setProducts((prev) =>
        prev.map((item) =>
          item.id === productId ? { ...item, active: nextActive } : item
        )
      );
    } catch (err) {
      setStatus((err as Error).message);
    }
  };

  const handleSubmit = async () => {
    setStatus(null);
    if (!form.name || !form.slug || !form.category) {
      setStatus("Please fill name, slug, and category.");
      return;
    }

    const payload = {
      name: form.name,
      slug: form.slug,
      price: Number(form.price || 0),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      category: form.category,
      brand: form.brand || undefined,
      images: form.images,
      description: form.description,
      shippingInfo: form.shippingInfo || undefined,
      featured: form.featured,
      active: form.active,
      sku: form.sku || undefined,
      colorOptions: form.colorOptions
        ? form.colorOptions.split(",").map((item) => item.trim()).filter(Boolean)
        : undefined,
      materials: form.materials || undefined,
      careInstructions: form.careInstructions || undefined,
      features: form.features
        ? form.features.split("\n").map((item) => item.trim()).filter(Boolean)
        : undefined,
      seoTitle: form.seoTitle || undefined,
      seoDescription: form.seoDescription || undefined,
      seoKeywords: form.seoKeywords
        ? form.seoKeywords.split(",").map((item) => item.trim()).filter(Boolean)
        : undefined,
      updatedAt: serverTimestamp(),
    };

    const cleanPayload = Object.fromEntries(
      Object.entries(payload).filter(([, value]) => value !== undefined)
    );

    try {
      if (editingId) {
        await updateDoc(doc(db, "products", editingId), cleanPayload);
        setStatus("Product updated.");
      } else {
        await addDoc(collection(db, "products"), {
          ...cleanPayload,
          createdAt: serverTimestamp(),
        });
        setStatus("Product added.");
      }
      resetForm();
      await loadProducts();
    } catch (err) {
      setStatus((err as Error).message);
    }
  };

  const handleBrochureUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setBrochureUploading(true);
    setBrochureStatus(null);

    try {
      const data = new FormData();
      data.append("file", file);
      const response = await fetch("/api/upload-brochure", {
        method: "POST",
        body: data,
      });
      const result = (await response.json()) as { file?: string; error?: string };
      if (!response.ok) throw new Error(result.error || "Brochure upload failed.");
      setBrochureStatus(`Brochure updated: ${result.file}`);
    } catch (err) {
      setBrochureStatus((err as Error).message);
    } finally {
      setBrochureUploading(false);
    }
  };

  if (loading || (!user && !loading)) return null;

  return (
    <div className="space-y-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
              Admin panel
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold text-slate-900">
              Welcome back, {user?.displayName || user?.email}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="#product-manager"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Product manager
            </a>
            <Link
              href="/admin/machines"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Machine manager
            </Link>
            <a
              href="#brochure-manager"
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Brochure manager
            </a>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total products", value: stats.total },
            { label: "Active", value: stats.active },
            { label: "Featured", value: stats.featured },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
            >
              <div className="text-sm text-slate-500">{item.label}</div>
              <div className="mt-2 text-2xl font-semibold text-slate-900">
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        id="product-manager"
        className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {editingId ? "Edit product" : "Add product"}
          </h2>
          {status && <span className="text-sm text-slate-600">{status}</span>}
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-slate-600">
                Name
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, name: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
              <label className="text-sm text-slate-600">
                Slug
                <input
                  type="text"
                  value={form.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setForm((prev) => ({ ...prev, slug: event.target.value }));
                  }}
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-sm text-slate-600">
                Price (optional)
                <input
                  type="number"
                  value={form.price}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, price: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
              <label className="text-sm text-slate-600">
                Compare at
                <input
                  type="number"
                  value={form.compareAtPrice}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      compareAtPrice: event.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
              <label className="text-sm text-slate-600">
                SKU
                <input
                  type="text"
                  value={form.sku}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, sku: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-sm text-slate-600">
                Category
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, category: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
                >
                  <option value="">Select category</option>
                  {[...new Set(categoryOptions.concat(products.map((p) => p.category)))]
                    .filter(Boolean)
                    .map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                </select>
              </label>
              <label className="text-sm text-slate-600">
                Brand
                <input
                  type="text"
                  value={form.brand}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, brand: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
              <label className="text-sm text-slate-600">
                Colors (comma)
                <input
                  type="text"
                  value={form.colorOptions}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, colorOptions: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
            </div>

            <label className="text-sm text-slate-600">
              Description
              <textarea
                rows={5}
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, description: event.target.value }))
                }
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              />
            </label>

            <label className="text-sm text-slate-600">
              Shipping info
              <textarea
                rows={3}
                value={form.shippingInfo}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, shippingInfo: event.target.value }))
                }
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-slate-600">
                Materials
                <input
                  type="text"
                  value={form.materials}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, materials: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
              <label className="text-sm text-slate-600">
                Care instructions
                <input
                  type="text"
                  value={form.careInstructions}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      careInstructions: event.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
            </div>

            <label className="text-sm text-slate-600">
              Features (one per line)
              <textarea
                rows={4}
                value={form.features}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, features: event.target.value }))
                }
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-slate-600">
                SEO title
                <input
                  type="text"
                  value={form.seoTitle}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, seoTitle: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
              <label className="text-sm text-slate-600">
                SEO keywords (comma)
                <input
                  type="text"
                  value={form.seoKeywords}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, seoKeywords: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
            </div>

            <label className="text-sm text-slate-600">
              SEO description
              <textarea
                rows={3}
                value={form.seoDescription}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, seoDescription: event.target.value }))
                }
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              />
            </label>

            <div className="flex flex-wrap gap-4 text-sm text-slate-600">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, featured: event.target.checked }))
                  }
                />
                Featured
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, active: event.target.checked }))
                  }
                />
                Active
              </label>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleSubmit}
                className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white"
              >
                {editingId ? "Update product" : "Save product"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700"
                >
                  Cancel edit
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">
              <p className="text-sm font-semibold text-slate-900">Product images</p>
              <p className="mt-2 text-xs text-slate-500">
                Upload images to /public/images/products
              </p>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => handleUpload(event.target.files)}
                className="mt-4 w-full text-sm"
              />
              {uploading && <p className="mt-3 text-xs text-slate-500">Uploading...</p>}
            </div>
            <div className="grid gap-3">
              {form.images.length === 0 ? (
                <p className="text-sm text-slate-500">No images uploaded.</p>
              ) : (
                form.images.map((src) => (
                  <div
                    key={src}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600"
                  >
                    <span className="truncate">{src}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          images: prev.images.filter((item) => item !== src),
                        }))
                      }
                      className="text-red-500"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Products
          </h2>
          <input
            type="search"
            placeholder="Search products"
            value={listQuery}
            onChange={(event) => setListQuery(event.target.value)}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm"
          />
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.2em] text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {busy ? (
                <tr>
                  <td className="px-4 py-6 text-slate-500" colSpan={5}>
                    Loading products...
                  </td>
                </tr>
              ) : visibleProducts.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-slate-500" colSpan={5}>
                    No products found.
                  </td>
                </tr>
              ) : (
                visibleProducts.map((product) => (
                  <tr key={product.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {product.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{product.slug}</td>
                    <td className="px-4 py-3 text-slate-600">{product.category}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          product.active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {product.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleActive(product.id, !product.active)}
                          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                        >
                          Mark {product.active ? "inactive" : "active"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600"
                        >
                          Delete
                        </button>
                        <Link
                          href={`/products/${product.slug || product.id}`}
                          target="_blank"
                          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section
        id="brochure-manager"
        className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="font-display text-2xl font-semibold text-slate-900">
          Brochure Manager
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Upload a PDF brochure. It will replace the current file used by the
          website download CTA.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept="application/pdf"
            onChange={(event) => handleBrochureUpload(event.target.files)}
            className="text-sm"
          />
          {brochureUploading && (
            <span className="text-sm text-slate-500">Uploading brochure...</span>
          )}
          <a
            href={BROCHURE_DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Open current brochure
          </a>
        </div>
        {brochureStatus && <p className="mt-3 text-sm text-slate-600">{brochureStatus}</p>}
      </section>
    </div>
  );
}
