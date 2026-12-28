import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { getActivePackages } from "@/lib/content";
import { PackageCardsGrid } from "@/components/PackageCardsGrid";

export const metadata = {
  title: "Package Details & Pricing",
};

async function PackagesContent() {
  await connection();
  const packages = await getActivePackages();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Packages &amp; Pricing
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-5xl">
          Choose Your Business Networking Membership
        </h1>
        <p className="mt-4 text-base text-slate-600">
          All packages include verified membership code, instant Pan-India &amp; location-matched WhatsApp group access, and retry-protected payment checkout.
        </p>
      </div>

      <div className="mt-12">
        <PackageCardsGrid packages={packages} />
      </div>

      <div className="mt-14 grid gap-6 rounded-3xl border border-slate-200 bg-white p-8 md:grid-cols-3">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Instant Group Allocation
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Unlock both (A) Pan-India groups and (B) City/State groups right after payment.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <RefreshCw className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Seamless Retry Protection
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Interrupted payments return straight to a fresh retry screen with your details intact.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-slate-900" />
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Admin-Managed Live Matrix
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Package pricing and regional WhatsApp group slots stay updated in real time.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center text-sm text-slate-500">
        Need custom multi-branch corporate onboarding?{" "}
        <Link href="/contact" className="font-semibold text-orange-600 hover:underline">
          Contact our team →
        </Link>
      </div>
    </div>
  );
}

export default function PackageDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-500">
          Loading membership packages...
        </div>
      }
    >
      <PackagesContent />
    </Suspense>
  );
}
