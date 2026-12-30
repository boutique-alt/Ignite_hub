import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Globe2,
  Layers,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import {
  getActiveCommunityEvents,
  getActiveWhatsAppMatrix,
} from "@/lib/content";

export const metadata = {
  title: "Community, WhatsApp Hubs & Events",
};

async function CommunityContent() {
  await connection();
  const [groups, events] = await Promise.all([
    getActiveWhatsAppMatrix(),
    getActiveCommunityEvents(),
  ]);
  const panIndia = groups.filter((g) => g.scope === "PAN_INDIA");
  const regional = groups.filter((g) => g.scope === "LOCATION");
  const other = groups.filter((g) => g.scope === "OTHER");

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 rounded-3xl bg-slate-900 px-6 py-10 text-white sm:px-10 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp Business Community &amp; Events Architecture
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Pan-India, City Chapters, Specialized Hubs &amp; Live Events
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Every verified member unlocks curated Pan-India industry channels, regional City/State chapters, specialized interest groups, and invitations to weekly webinars &amp; founder meetups.
          </p>
        </div>
        <Link
          href="/register"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Unlock Your Groups
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Upcoming Community Events, Webinars & City Mixers */}
      <section className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CalendarDays className="h-6 w-6 text-orange-500" />
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                Upcoming Community Events &amp; Webinars ({events.length})
              </h2>
              <p className="text-xs text-slate-500">
                Networking mixers, founder roundtables, and weekly marketing, sales &amp; growth workshops.
              </p>
            </div>
          </div>
          <Link
            href="/register"
            className="text-xs font-semibold text-orange-600 hover:underline"
          >
            Join Network for Event Access →
          </Link>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#071A3B]">
                    {ev.eventType}
                  </span>
                  {ev.isFeatured && (
                    <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-bold text-orange-700">
                      Featured Session
                    </span>
                  )}
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-slate-900">
                  {ev.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {ev.description}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
                <div className="space-y-0.5">
                  <p className="font-semibold text-slate-800">
                    {ev.eventDateLabel}
                  </p>
                  <p className="inline-flex items-center gap-1 text-slate-500">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                    {ev.locationLabel}
                  </p>
                </div>
                <Link
                  href={ev.registrationUrl || "/register"}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-orange-500"
                >
                  Reserve Seat
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* (A) Pan-India Hubs */}
      <section className="mt-14">
        <div className="flex items-center gap-2.5">
          <Globe2 className="h-6 w-6 text-orange-500" />
          <h2 className="font-display text-2xl font-bold text-slate-900">
            (A) Pan-India WhatsApp Business Hubs ({panIndia.length})
          </h2>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {panIndia.map((g) => (
            <div
              key={g.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                    Pan-India Access
                  </span>
                  <Lock className="h-4 w-4 text-slate-400" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                  {g.groupName}
                </h3>
                {g.description && (
                  <p className="mt-2 text-sm text-slate-600">{g.description}</p>
                )}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>Capacity: {g.maxCapacity} members</span>
                <span className="font-semibold text-emerald-600">Active</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* (B) Regional City Hubs */}
      <section className="mt-14">
        <div className="flex items-center gap-2.5">
          <MapPin className="h-6 w-6 text-emerald-600" />
          <h2 className="font-display text-2xl font-bold text-slate-900">
            (B) Active City &amp; State Business Chapters ({regional.length})
          </h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {regional.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  {g.city}, {g.state}
                </span>
                <Lock className="h-4 w-4 text-slate-400" />
              </div>
              <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                {g.groupName}
              </h3>
              {g.description && (
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {g.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* (C) Other / Specialized Industry & Interest Hubs */}
      {other.length > 0 && (
        <section className="mt-14">
          <div className="flex items-center gap-2.5">
            <Layers className="h-6 w-6 text-indigo-600" />
            <h2 className="font-display text-2xl font-bold text-slate-900">
              (C) Other Specialized &amp; Industry Hubs ({other.length})
            </h2>
          </div>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {other.map((g) => (
              <div
                key={g.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      Specialized Hub
                    </span>
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                    {g.groupName}
                  </h3>
                  {g.description && (
                    <p className="mt-2 text-sm text-slate-600">{g.description}</p>
                  )}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span>Capacity: {g.maxCapacity} members</span>
                  <span className="font-semibold text-emerald-600">Active</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Community Guidelines & HQ Map */}
      <section className="mt-14 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-7">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-slate-900" />
            <h3 className="font-display text-xl font-bold text-slate-900">
              Community Code of Conduct
            </h3>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {[
              "Introduce your business clearly with city, offerings, and ideal client profile.",
              "Share genuine B2B requirements, partnership leads, and verified referrals.",
              "Zero spam, unsolicited forwards, or misleading/fake promotions.",
              "Respect fellow members' privacy and conduct transactions transparently.",
            ].map((rule) => (
              <li key={rule} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-6 py-4">
            <h3 className="font-display text-lg font-bold text-slate-900">
              {BRAND_CONFIG.name} Coordination Office ({BRAND_CONFIG.legalEntity})
            </h3>
            <p className="text-xs text-slate-500">{BRAND_CONFIG.address}</p>
          </div>
          <iframe
            title="Office Google Map Location"
            src={BRAND_CONFIG.googleMapEmbedUrl}
            className="h-60 w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
}

export default function CommunityPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">
          Loading community hubs &amp; events...
        </div>
      }
    >
      <CommunityContent />
    </Suspense>
  );
}
