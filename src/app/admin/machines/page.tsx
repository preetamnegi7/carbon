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
import { db } from "@/lib/firebase";
import type { Machine } from "@/lib/types";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

type MachineFormState = {
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  description: string;
  image: string;
  gallery: string[];
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  featured: boolean;
  active: boolean;
};

const emptyMachineForm: MachineFormState = {
  name: "",
  slug: "",
  category: "Machines",
  shortDescription: "",
  description: "",
  image: "",
  gallery: [],
  seoTitle: "",
  seoDescription: "",
  seoKeywords: "",
  featured: false,
  active: true,
};

export default function AdminMachinesPage() {
  const router = useRouter();
  const { user, loading, isAdmin } = useAuth();
  const [machines, setMachines] = useState<Machine[]>([]);
  const [busy, setBusy] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [listQuery, setListQuery] = useState("");
  const [form, setForm] = useState<MachineFormState>(emptyMachineForm);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
    if (!loading && user && !isAdmin) router.replace("/");
  }, [loading, user, isAdmin, router]);

  const loadMachines = useCallback(async () => {
    setBusy(true);
    try {
      const ref = collection(db, "machines");
      const snapshot = await getDocs(query(ref, limit(200)));
      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...(item.data() as Omit<Machine, "id">),
      })) as Machine[];
      setMachines(
        data.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
      );
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (user && isAdmin) {
      loadMachines();
    }
  }, [user, isAdmin, loadMachines]);

  useEffect(() => {
    if (!slugTouched) {
      setForm((prev) => ({ ...prev, slug: slugify(prev.name) }));
    }
  }, [form.name, slugTouched]);

  const stats = useMemo(
    () => ({
      total: machines.length,
      active: machines.filter((item) => item.active).length,
      featured: machines.filter((item) => item.featured).length,
    }),
    [machines]
  );

  const visibleMachines = useMemo(() => {
    const needle = listQuery.trim().toLowerCase();
    if (!needle) return machines;
    return machines.filter((item) => {
      return (
        item.name.toLowerCase().includes(needle) ||
        item.slug.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle)
      );
    });
  }, [machines, listQuery]);

  const resetForm = () => {
    setForm(emptyMachineForm);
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
      const response = await fetch("/api/upload", { method: "POST", body: data });
      if (!response.ok) throw new Error("Upload failed.");
      const result = (await response.json()) as { files: string[] };
      setForm((prev) => ({
        ...prev,
        image: prev.image || result.files[0],
        gallery: [...prev.gallery, ...result.files],
      }));
    } catch (err) {
      setStatus((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (machine: Machine) => {
    setEditingId(machine.id);
    setSlugTouched(true);
    setForm({
      name: machine.name || "",
      slug: machine.slug || "",
      category: machine.category || "Machines",
      shortDescription: machine.shortDescription || "",
      description: machine.description || "",
      image: machine.image || "",
      gallery: machine.gallery || [],
      seoTitle: machine.seoTitle || "",
      seoDescription: machine.seoDescription || "",
      seoKeywords: machine.seoKeywords?.join(", ") || "",
      featured: Boolean(machine.featured),
      active: machine.active,
    });
    setStatus(`Editing "${machine.name}"`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (machine: Machine) => {
    const ok = window.confirm(`Delete "${machine.name}"? This cannot be undone.`);
    if (!ok) return;
    try {
      await deleteDoc(doc(db, "machines", machine.id));
      if (editingId === machine.id) {
        resetForm();
      }
      setStatus("Machine deleted.");
      await loadMachines();
    } catch (err) {
      setStatus((err as Error).message);
    }
  };

  const handleSubmit = async () => {
    setStatus(null);
    if (!form.name || !form.slug || !form.description || !form.image) {
      setStatus("Please fill name, slug, description, and cover image.");
      return;
    }

    const payload = {
      name: form.name,
      slug: form.slug,
      category: form.category || "Machines",
      shortDescription: form.shortDescription,
      description: form.description,
      image: form.image,
      gallery: form.gallery,
      seoTitle: form.seoTitle || undefined,
      seoDescription: form.seoDescription || undefined,
      seoKeywords: form.seoKeywords
        ? form.seoKeywords.split(",").map((item) => item.trim()).filter(Boolean)
        : undefined,
      featured: form.featured,
      active: form.active,
      updatedAt: serverTimestamp(),
    };

    try {
      const cleanPayload = Object.fromEntries(
        Object.entries(payload).filter(([, value]) => value !== undefined)
      );
      if (editingId) {
        await updateDoc(doc(db, "machines", editingId), cleanPayload);
        setStatus("Machine updated.");
      } else {
        await addDoc(collection(db, "machines"), {
          ...cleanPayload,
          createdAt: serverTimestamp(),
        });
        setStatus("Machine added.");
      }
      resetForm();
      await loadMachines();
    } catch (err) {
      setStatus((err as Error).message);
    }
  };

  const toggleActive = async (machineId: string, nextActive: boolean) => {
    try {
      await updateDoc(doc(db, "machines", machineId), {
        active: nextActive,
        updatedAt: serverTimestamp(),
      });
      setMachines((prev) =>
        prev.map((item) =>
          item.id === machineId ? { ...item, active: nextActive } : item
        )
      );
    } catch (err) {
      setStatus((err as Error).message);
    }
  };

  if (loading || (!user && !loading)) return null;

  return (
    <div className="space-y-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-emerald-600">
              Admin panel
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold text-slate-900">
              Machine Listing Manager
            </h1>
          </div>
          <Link
            href="/admin"
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Product manager
          </Link>
          <Link
            href="/admin#brochure-manager"
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Brochure manager
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total machines", value: stats.total },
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

      <section className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            {editingId ? "Edit machine" : "Add machine"}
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

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-slate-600">
                Category
                <input
                  type="text"
                  value={form.category}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, category: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
              <label className="text-sm text-slate-600">
                Cover image URL
                <input
                  type="text"
                  value={form.image}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, image: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                />
              </label>
            </div>

            <label className="text-sm text-slate-600">
              Short description
              <input
                type="text"
                value={form.shortDescription}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    shortDescription: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              />
            </label>

            <label className="text-sm text-slate-600">
              Description
              <textarea
                rows={6}
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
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
                    setForm((prev) => ({
                      ...prev,
                      seoKeywords: event.target.value,
                    }))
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
                  setForm((prev) => ({
                    ...prev,
                    seoDescription: event.target.value,
                  }))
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
                {editingId ? "Update machine" : "Save machine"}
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
              <p className="text-sm font-semibold text-slate-900">Machine images</p>
              <p className="mt-2 text-xs text-slate-500">
                Upload image files and use first as cover image.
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
              {form.gallery.length === 0 ? (
                <p className="text-sm text-slate-500">No images uploaded.</p>
              ) : (
                form.gallery.map((src) => (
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
                          image: prev.image === src ? "" : prev.image,
                          gallery: prev.gallery.filter((item) => item !== src),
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
          <h2 className="font-display text-2xl font-semibold text-slate-900">Machines</h2>
          <input
            type="search"
            placeholder="Search machines"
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
                    Loading machines...
                  </td>
                </tr>
              ) : visibleMachines.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-slate-500" colSpan={5}>
                    No machines found.
                  </td>
                </tr>
              ) : (
                visibleMachines.map((machine) => (
                  <tr key={machine.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium text-slate-900">{machine.name}</td>
                    <td className="px-4 py-3 text-slate-600">{machine.slug}</td>
                    <td className="px-4 py-3 text-slate-600">{machine.category}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          machine.active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {machine.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(machine)}
                          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleActive(machine.id, !machine.active)}
                          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                        >
                          Mark as {machine.active ? "inactive" : "active"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(machine)}
                          className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600"
                        >
                          Delete
                        </button>
                        <Link
                          href={`/machines/${machine.slug || machine.id}`}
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
    </div>
  );
}
