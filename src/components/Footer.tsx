import Image from "next/image";
import Link from "next/link";
import { BROCHURE_DOWNLOAD_URL, CONTACT_EMAIL } from "@/lib/siteConfig";

export default function Footer() {
  return (
    <footer className="mx-auto w-full max-w-7xl px-6 pb-12">
      <div className="rounded-[32px] bg-slate-900 px-8 py-10 text-slate-200 shadow-lg">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr_1fr]">
          <div className="space-y-4">
            <Image
              src="/carbon-fusion-logo-white.webp"
              alt="Carbon Fusion"
              width={160}
              height={80}
              className="h-12 w-auto"
            />
            <p className="text-sm text-slate-300">
              Launched in 2018 in a small workspace in Delhi NCR, Carbon Fusion
              is a green initiative that turns plastic waste into durable
              products and local jobs.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/products">Products</Link>
              </li>
              <li>
                <Link href="/machines">Machines</Link>
              </li>
              <li>
                <Link href="/contact">Contact Us</Link>
              </li>
              <li>
                <a href={BROCHURE_DOWNLOAD_URL} download>
                  Download Brochure
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Contact Us</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              <li>Carbon Fusion, E-45, E Block, Sector 8, Noida, Uttar Pradesh 201301</li>
              <li>{CONTACT_EMAIL}</li>
              <li>+91 9953 262 208</li>
              <li>9AM to 6PM</li>
            </ul>
            <div className="mt-4 flex items-center gap-3">
              {[
                "F",
                "I",
                "Y",
              ].map((label) => (
                <span
                  key={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-white"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-8 border-t border-slate-700 pt-6 text-center text-xs text-slate-400">
          All Right Reserved (c) 2025 CARBON FUSION
        </div>
      </div>
    </footer>
  );
}
