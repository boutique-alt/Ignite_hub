import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  Layers,
  MapPin,
  MessageSquareMore,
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
    title: "Pan-India B2B Reach",
    points: [
      "Connect directly with business owners from 24+ Indian states",
      "Discover national suppliers, OEM manufacturers, and wholesale partners",
      "Expand distribution beyond your home city without middlemen",
    ],
  },
  {
    icon: MapPin,
    title: "City & State Targeted WhatsApp Groups",
    points: [
      "Automatic allocation to multiple city/state WhatsApp Business groups",
      "Build local trust, referrals, and in-person business meetups",
      "Tap into regional buyers looking for nearby service providers",
    ],
  },
  {
    icon: Zap,
    title: "Instant Onboarding Right After Payment",
    points: [
      "Zero manual waiting — group invite links appear immediately on Payment Acknowledgement",
      "Smooth payment retry screen if your bank/UPI ever disconnects",
      "Printable membership code and order acknowledgement",
    ],
  },
  {
    icon: MessageSquareMore,
    title: "High-Signal Business Conversations",
    points: [
      "Dedicated channels for MSME/Trade, Founders, and Digital/Agency Services",
      "Moderated community rules to keep groups clean and deal-focused",
      "Weekly requirement & partnership posting opportunities",
    ],
  },
  {
    icon: Layers,
    title: "Multi-Industry Collaboration",
    points: [
      "12+ active business sectors represented in one ecosystem",
      "Cross-referrals between marketing, IT, finance, logistics, and manufacturing",
      "Co-bidding & joint venture discovery for larger contracts",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Dedicated Member Support",
    points: [
      "Direct WhatsApp & email onboarding assistance",
      "Automatic replacement group links whenever a group reaches capacity",
      "Transparent membership terms and clear documentation",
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
          Designed for business owners who want measurable leads, trusted vendor connections, and strong regional presence without wasting time on cold outreach.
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
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            See Package Pricing &amp; Start Today
          </h2>
          <p className="mt-1.5 text-sm text-slate-300">
            Compare plans or jump straight into registration to lock in your city groups.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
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
