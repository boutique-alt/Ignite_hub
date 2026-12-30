import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  Compass,
  Globe2,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { getSiteContentMap } from "@/lib/content";

export const metadata = {
  title: "About Us",
};

async function AboutContent() {
  await connection();
  const content = await getSiteContentMap();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-slate-900 px-6 py-12 text-white sm:px-12">
        <span className="inline-flex rounded-full bg-orange-500/20 px-3 py-1 text-xs font-semibold text-orange-300">
          About {BRAND_CONFIG.name}
        </span>
        <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight sm:text-5xl">
          {content.about_headline}
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-300">
          {content.about_story}
        </p>
      </div>

      {/* Mission & Vision aligned with business growth philosophy */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <Target className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            Our Mission
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            To democratize access to trusted B2B networking, lead-sharing communities, and curated business resources—enabling founders, MSMEs, startups, and service providers of every size to connect, collaborate, and grow together.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#071A3B]">
            <Compass className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
            Our Vision
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            To become India&apos;s most trusted digital + local business growth network where every entrepreneur—from metros to tier-2/3 hubs—discovers verified buyers, strategic partnerships, and active mentorship inside one ecosystem.
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: Globe2,
            title: "Pan-India + City + Specialized Hubs",
            desc: "Every verified member enters national industry groups, dedicated City/State chapters, and specialized channels tailored for B2B referrals, startups, hiring, and partner offers.",
          },
          {
            icon: Users,
            title: "Live Webinars & City Meetups",
            desc: "Beyond WhatsApp groups, our community calendar hosts weekly expert webinars, online networking mixers, and regional in-person entrepreneur meetups.",
          },
          {
            icon: ShieldCheck,
            title: "Moderated & Verified Trust",
            desc: "Strict anti-spam moderation, confidential onboarding verification, and direct support backed by Innokies Technology ensure high-signal conversations.",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-slate-200 bg-white p-8 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-orange-400">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Join 2,400+ Active Business Owners Across India
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Explore our membership packages and unlock Pan-India, City &amp; specialized WhatsApp hubs today.
            </p>
          </div>
        </div>
        <Link
          href="/register"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Enrol Now
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-sm text-slate-500">
          Loading About page...
        </div>
      }
    >
      <AboutContent />
    </Suspense>
  );
}
