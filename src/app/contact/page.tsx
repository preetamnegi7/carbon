"use client";

import { FormEvent, useState } from "react";
import { CONTACT_EMAIL } from "@/lib/siteConfig";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("India");
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);
    setError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: `${countryCode} ${phone}`.trim(),
          message: `Country: ${country}\n\n${message}`,
          pageUrl: typeof window !== "undefined" ? window.location.href : "",
        }),
      });

      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(result.error || "Unable to send inquiry.");
      }

      setStatus("Thanks! Your inquiry has been sent. Our team will contact you soon.");
      setName("");
      setEmail("");
      setCountry("India");
      setCountryCode("+91");
      setPhone("");
      setMessage("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-[32px] border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="font-display text-5xl font-semibold text-slate-900">
          Visit Our Workshop
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Where Sustainability Meets Innovation
        </p>
      </section>

      <section className="grid gap-8 lg:grid-cols-[1.25fr_0.95fr]">
        <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
          <iframe
            title="Carbon Fusion Workshop Location"
            src="https://www.google.com/maps?q=Carbon+Fusion,+E-45,+E+Block,+Sector+8,+Noida,+Uttar+Pradesh+201301&output=embed"
            className="h-[580px] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-display text-4xl font-semibold text-slate-900">
            Let&apos;s Create a Greener Tomorrow Together
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Have questions or want to collaborate? Reach out to us.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Full Name*"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email*"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary"
            />
            <input
              type="text"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              placeholder="Country"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary"
            />

            <div className="grid grid-cols-[110px_1fr] gap-2">
              <select
                value={countryCode}
                onChange={(event) => setCountryCode(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-primary"
                aria-label="Country code"
              >
                <option value="+91">+91</option>
                <option value="+1">+1</option>
                <option value="+44">+44</option>
                <option value="+61">+61</option>
                <option value="+971">+971</option>
              </select>
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="Phone"
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <textarea
              required
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={5}
              placeholder="What are you looking for?"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-primary"
            />

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? "Sending..." : "Submit"}
            </button>

            {status && <p className="text-sm font-medium text-emerald-700">{status}</p>}
            {error && <p className="text-sm font-medium text-red-600">{error}</p>}

            <p className="text-xs text-slate-500">
              Direct email fallback:{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-primary hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
