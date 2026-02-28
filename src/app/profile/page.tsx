"use client";

import { FormEvent, useEffect, useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore/lite";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { sendVerificationEmail } from "@/lib/auth";
import { db } from "@/lib/firebase";

const emptyProfile = {
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

type Profile = typeof emptyProfile;

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      return;
    }

    const load = async () => {
      if (!user) return;
      const ref = doc(db, "users", user.uid);
      const snapshot = await getDoc(ref);
      if (snapshot.exists()) {
        const data = snapshot.data() as Partial<Profile>;
        setProfile({ ...emptyProfile, ...data });
      }
    };

    load();
  }, [loading, user, router]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user) return;
    setBusy(true);
    setStatus(null);
    try {
      const ref = doc(db, "users", user.uid);
      await setDoc(
        ref,
        {
          ...profile,
          email: user.email,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setStatus("Profile saved.");
    } catch (err) {
      setStatus((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return null;
  }

  const isPasswordUser = user?.providerData?.some(
    (provider) => provider.providerId === "password"
  );

  return (
    <div className="space-y-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="font-display text-3xl font-semibold text-slate-900">
          Profile & Delivery Address
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Save your details for faster inquiry coordination.
        </p>
        {user && isPasswordUser && !user.emailVerified && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
            Please verify your email to unlock full account access.
            <button
              type="button"
              onClick={async () => {
                setBusy(true);
                setStatus(null);
                try {
                  await sendVerificationEmail();
                  setStatus("Verification email sent.");
                } catch (err) {
                  setStatus((err as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
              className="mt-3 block rounded-full border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-700"
            >
              Resend verification email
            </button>
          </div>
        )}
      </section>

      <form
        onSubmit={handleSubmit}
        className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-sm text-slate-600">
            Full name
            <input
              type="text"
              value={profile.fullName}
              onChange={(event) =>
                setProfile((prev) => ({ ...prev, fullName: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Phone
            <input
              type="tel"
              value={profile.phone}
              onChange={(event) =>
                setProfile((prev) => ({ ...prev, phone: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600 sm:col-span-2">
            Address line 1
            <input
              type="text"
              value={profile.addressLine1}
              onChange={(event) =>
                setProfile((prev) => ({
                  ...prev,
                  addressLine1: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600 sm:col-span-2">
            Address line 2
            <input
              type="text"
              value={profile.addressLine2}
              onChange={(event) =>
                setProfile((prev) => ({
                  ...prev,
                  addressLine2: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Landmark
            <input
              type="text"
              value={profile.landmark}
              onChange={(event) =>
                setProfile((prev) => ({ ...prev, landmark: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            City
            <input
              type="text"
              value={profile.city}
              onChange={(event) =>
                setProfile((prev) => ({ ...prev, city: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            State
            <input
              type="text"
              value={profile.state}
              onChange={(event) =>
                setProfile((prev) => ({ ...prev, state: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Postal code
            <input
              type="text"
              value={profile.postalCode}
              onChange={(event) =>
                setProfile((prev) => ({
                  ...prev,
                  postalCode: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Country
            <input
              type="text"
              value={profile.country}
              onChange={(event) =>
                setProfile((prev) => ({ ...prev, country: event.target.value }))
              }
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm"
            />
          </label>
        </div>
        {status && <p className="mt-4 text-sm text-slate-600">{status}</p>}
        <button
          type="submit"
          disabled={busy}
          className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white"
        >
          {busy ? "Saving..." : "Save profile"}
        </button>
      </form>
    </div>
  );
}
