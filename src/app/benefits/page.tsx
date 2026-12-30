import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Globe2,
  Handshake,
  Layers,
  MapPin,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata = {
  title: "Membership Benefits",
};

const BENEFITS = [
  {
    icon: Globe2,
    title: "Pan-India B2B Reach & Referrals",
    points: [
      "Connect directly with verified business owners across 24+ Indian states",
      "Discover prospective clients, national suppliers, OEMs, and wholesale partners",
      "Expand distribution and B2B deal flow beyond your home city",
    ],
  },
  {
    icon: MapPin,
    title: "City, State & Specialized ('Other') Groups",
    points: [
      "Automatic allocation to your local City & State WhatsApp Business hubs",
      "Access specialized channels for Startups, Hiring/Internships & Partner Deals",
      "Build high-trust regional relationships and in-person local referrals",
    ],
  },
  {
    icon: CalendarDays,
    title: "Weekly Webinars, Mixers & Workshops",
    points: [
      "Join online entrepreneur webinars on marketing, sales, leadership & tech",
      "Participate in structured Pan-India networking mixers and pitch rooms",
      "Get early invites to regional city coffee meetups and roundtables",
    ],
  },
  {
    icon: Handshake,
    title: "Strategic Collaborations & Vendor Discovery",
    points: [
      "Cross-referrals across 12+ industries including IT, MSME, Finance & Trade",
      "Direct access to hiring talent, agency partners, and co-bidding opportunities",
      "Member-only partner offers, software discounts, and B2B deal alerts",
    ],
  },
  {
    icon: Zap,
    title: "Instant Onboarding & Payment Retry Protection",
    points: [
      "Zero manual waiting — WhatsApp invite links unlock immediately after payment",
      "Automatic payment retry protection preserves your registration if UPI/bank drops",
      "Instant Registration Code & printable Order Acknowledgement",
    ],
  },
  {
    icon: Layers,
    title: "Moderated High-Trust Environment",
    points: [
      "Clear anti-spam guidelines so discussions remain strictly business-focused",
      "Confidential onboarding & verification protecting member contact privacy",
      "Active capacity management replacing full WhatsApp groups promptly",
    ],
  },
];

export default function BenefitsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Member Value &amp; ROI
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-5xl">
          Everything You Unlock With {BRAND_CONFIG.name}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          Built for founders and business owners seeking qualified B2B leads, trusted partnerships, curated WhatsApp groups, and growth events without cold-outreach noise.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {BENEFITS.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <div
              key={benefit.title}
              className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-orange-400">
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-slate-900">
                {benefit.title}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {benefit.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl bg-slate-900 p-8 text-white sm:flex-row sm:items-center sm:p-10">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-orange-400">
            <ShieldCheck className="h-4 w-4" />
            Pan-India Business Community
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            See Package Pricing &amp; Start Today
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            Compare plans, explore upcoming community events, or jump straight into registration.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/community"
            className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Community &amp; Events
          </Link>
          <Link
            href="/package-details"
            className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Package Details
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600"
          >
            Register Now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
