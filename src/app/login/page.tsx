"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  sendVerificationEmail,
} from "@/lib/auth";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, isAdmin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isPasswordUser = user?.providerData?.some(
    (provider) => provider.providerId === "password"
  );

  useEffect(() => {
    if (!loading && user) {
      if (isPasswordUser && !user.emailVerified) {
        setNotice(
          "Please verify your email address. Check your inbox for a verification link."
        );
        return;
      }
      router.replace(isAdmin ? "/admin" : "/profile");
    }
  }, [loading, user, isAdmin, router, isPasswordUser]);

  const handleEmailAuth = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === "signin") {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password);
        await sendVerificationEmail();
        setNotice(
          "Verification email sent. Please verify your account before continuing."
        );
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="font-display text-3xl font-semibold text-slate-900">
          Sign in
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Access your Carbon Fusion account to manage orders and addresses.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy}
            className="rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm"
          >
            Continue with Google
          </button>
          <Link
            href="/"
            className="rounded-full bg-primary px-4 py-3 text-center text-sm font-semibold text-white"
          >
            Back to home
          </Link>
        </div>

        <form onSubmit={handleEmailAuth} className="mt-8 space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
            Email sign-in
          </div>
          <label className="block text-sm text-slate-600">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900"
            />
          </label>
          <label className="block text-sm text-slate-600">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900"
            />
          </label>
          {error && <p className="text-sm text-red-500">{error}</p>}
          {notice && <p className="text-sm text-emerald-600">{notice}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white"
          >
            {mode === "signin" ? "Sign in" : "Create account"}
          </button>
          {isPasswordUser && user && !user.emailVerified && (
            <button
              type="button"
              onClick={async () => {
                setBusy(true);
                setError(null);
                try {
                  await sendVerificationEmail();
                  setNotice("Verification email resent.");
                } catch (err) {
                  setError((err as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
              className="w-full rounded-full border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700"
            >
              Resend verification email
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setMode((prev) => (prev === "signin" ? "signup" : "signin"))
            }
            className="w-full rounded-full border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700"
          >
            {mode === "signin"
              ? "Need an account? Create one"
              : "Already have an account? Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
