"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { collection, getDocs, query, where } from "firebase/firestore/lite";
import { useAuth } from "@/hooks/useAuth";
import { db } from "@/lib/firebase";
import { BROCHURE_DOWNLOAD_URL } from "@/lib/siteConfig";
import InquiryModal from "@/components/InquiryModal";

const SearchIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    className="h-4 w-4 text-slate-500"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

const UserIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    className="h-5 w-5"
    aria-hidden="true"
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c2.2-3.2 5-4.8 8-4.8s5.8 1.6 8 4.8" />
  </svg>
);

const defaultCategories = [
  "All Categories",
  "Furniture",
  "Lifestyle",
  "Machines",
  "Accessories",
];

export default function Header() {
  const router = useRouter();
  const { user, loading, isAdmin, signOut } = useAuth();
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState(defaultCategories);
  const [category, setCategory] = useState(defaultCategories[0]);

  useEffect(() => {
    const loadCategories = async () => {
      const found = new Set<string>(defaultCategories.slice(1));
      const loadFromCollection = async (collectionName: "products" | "machines") => {
        const ref = collection(db, collectionName);
        const q = query(ref, where("active", "==", true));
        const snapshot = await getDocs(q);
        snapshot.forEach((doc) => {
          const data = doc.data();
          if (typeof data.category === "string" && data.category.trim()) {
            found.add(data.category.trim());
          }
        });
      };

      await Promise.allSettled([
        loadFromCollection("products"),
        loadFromCollection("machines"),
      ]);

      const merged = ["All Categories", ...Array.from(found).sort()];
      setCategories(merged);
      setCategory((prev) => (merged.includes(prev) ? prev : "All Categories"));
    };

    loadCategories();
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (category && category !== "All Categories") params.set("category", category);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative flex items-center">
              <img
                src="/carbon-fusion-logo-wide.avif"
                alt="Carbon Fusion"
                className="h-10 w-auto"
              />
            </div>
          </Link>

          <div className="flex w-full flex-1 justify-center md:w-auto">
            <div className="flex w-full max-w-2xl items-center gap-3 rounded-full border border-slate-200 bg-white/90 px-4 py-2 shadow-sm">
              <select
                className="rounded-full bg-transparent text-sm text-slate-600 outline-none"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                aria-label="Product category"
              >
                {categories.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="h-6 w-px bg-slate-200" />
              <div className="flex flex-1 items-center gap-2">
                <SearchIcon />
                <input
                  type="search"
                  placeholder="Search for products and machines"
                  className="w-full bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleSearch();
                    }
                  }}
                />
              </div>
              <button
                type="button"
                onClick={handleSearch}
                className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white"
              >
                Search
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={BROCHURE_DOWNLOAD_URL}
              download
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:border-slate-300"
            >
              Brochure
            </a>
            <InquiryModal triggerLabel="Connect with us" />
            {!loading && user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/profile"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-sm font-semibold text-slate-700 shadow-sm hover:border-slate-300"
                  aria-label="Profile"
                >
                  {user.displayName?.charAt(0) || user.email?.charAt(0) || "U"}
                </Link>
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:border-slate-300"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300"
                aria-label="Sign in"
              >
                <UserIcon />
              </Link>
            )}
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600">
          <Link className="text-slate-900" href="/">
            Home
          </Link>
          <Link href="/about">About Us</Link>
          <Link href="/products">Products</Link>
          <Link href="/machines">Machines</Link>
          <Link href="/contact">Contact Us</Link>
          {isAdmin && <Link href="/admin">Admin</Link>}
        </nav>
      </div>
    </header>
  );
}
