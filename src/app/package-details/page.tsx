import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, Building2, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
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

      <div className="mt-10 rounded-3xl border-2 border-[#FF6B00]/25 bg-gradient-to-r from-[#FFF6EE] via-white to-[#F0F7FF] p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#071A3B] text-[#FF6B00]">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF6B00]">
                Enterprise &amp; Team Enrolment
              </span>
              <h2 className="mt-0.5 font-display text-xl font-bold text-[#071A3B]">
                Need Custom Multi-Branch Corporate Onboarding?
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Get dedicated onboarding for multiple branches, regional sales teams, or bespoke city coverage across India.
              </p>
            </div>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#FF6B00] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#EA580C]"
          >
            Contact our team
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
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
