import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Globe2,
  Handshake,
  MapPin,
  MessageCircle,
  Play,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import {
  getActivePackages,
  getActiveWhatsAppMatrix,
  getSiteContentMap,
} from "@/lib/content";
import { CityPreviewWidget } from "@/components/CityPreviewWidget";
import { PackageCardsGrid } from "@/components/PackageCardsGrid";
import { FaqAccordion } from "@/components/FaqAccordion";
import { DEFAULT_FAQS } from "@/lib/faqs";

const DEFAULT_HERO_HEADLINE =
  "Connect With Verified Business Owners Across Every City in India";

async function DynamicHomepageSections() {
  await connection();
  const [content, packages, groups] = await Promise.all([
    getSiteContentMap(),
    getActivePackages(),
    getActiveWhatsAppMatrix(),
  ]);

  const previewGroups = groups.map((g) => ({
    id: g.id,
    scope: g.scope,
    state: g.state,
    city: g.city,
    groupName: g.groupName,
    description: g.description,
  }));

  const isDefaultHeadline =
    !content.hero_headline ||
    content.hero_headline.trim() === DEFAULT_HERO_HEADLINE;

  return (
    <>
      {/* Approved Light-Themed Desktop-First Hero Section */}
      <section
        aria-label="IgniteHub Business Network Introduction"
        className="relative overflow-x-clip bg-[linear-gradient(115deg,#FFFFFF_0%,#F8FBFF_42%,#E8F3FF_100%)]"
      >
        {/* Subtle Decorative Background Elements */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 top-4 h-36 w-36 rounded-full bg-[#E3F0FF]/75 md:-left-24 md:top-10 md:h-60 md:w-60 md:bg-[#E3F0FF]/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 top-16 h-40 w-40 rounded-full bg-[#DCEBFC]/80 md:-right-24 md:top-20 md:h-72 md:w-72"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-56 rounded-full bg-[#FDF2DF]/80 blur-2xl md:-bottom-16 md:-left-20 md:h-64 md:w-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[4%] top-[10%] h-64 w-64 rounded-full bg-[#CFE4FF]/45 blur-3xl md:right-[8%] md:top-[14%] md:h-[520px] md:w-[520px]"
        />
        {/* Top-left subtle dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-2 top-20 h-14 w-16 opacity-50 md:left-3 md:top-28 md:h-20 md:w-24 md:opacity-55"
          style={{
            backgroundImage: "radial-gradient(#9EC5F8 1.6px, transparent 1.6px)",
            backgroundSize: "14px 14px",
          }}
        />
        {/* Bottom-right subtle dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-16 right-2 h-14 w-16 opacity-50 md:right-4 md:h-20 md:w-24 md:opacity-55"
          style={{
            backgroundImage: "radial-gradient(#9EC5F8 1.6px, transparent 1.6px)",
            backgroundSize: "14px 14px",
          }}
        />

        {/* Mobile-Only Hero Layout (320px - 767px) matching mobile reference */}
        <div className="relative z-10 mx-auto w-full px-4 pb-20 pt-[82px] md:hidden">
          <div className="flex justify-center">
            <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#FFB884] bg-[#FFF5EB] px-3.5 py-1 text-[10.5px] font-medium text-[#071B46] min-[375px]:px-4 min-[375px]:py-1.5 min-[375px]:text-[11.5px] min-[414px]:text-[12px]">
              <TrendingUp
                className="h-3.5 w-3.5 shrink-0 text-[#FF7000]"
                aria-hidden="true"
              />
              <span className="leading-snug text-center">{content.hero_badge}</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            {/* Left Heading (~57%) */}
            <div className="relative z-10 w-[59%] min-[390px]:w-[57%] pr-1">
              <h1 className="font-display text-[clamp(1.55rem,7.4vw,2.35rem)] font-extrabold leading-[1.07] tracking-[-0.025em] text-[#071B46]">
                {isDefaultHeadline ? (
                  <>
                    Connect With{" "}
                    Verified{" "}
                    Business{" "}
                    Owners{" "}
                    Across Every{" "}
                    City in{" "}
                    <span className="relative inline-block text-[#FF7000]">
                      India
                      <svg
                        viewBox="0 0 180 18"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                        className="absolute -bottom-1.5 left-0 h-2.5 w-full"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M2 13.5C45 4 122 1.5 178 9C179 9.2 178.5 11.2 177 11.2C120 6 48 8.5 4 15.2C2 15.5 0.5 13.8 2 13.5Z"
                          fill="#FF7000"
                        />
                      </svg>
                    </span>
                  </>
                ) : (
                  content.hero_headline
                )}
              </h1>
            </div>

            {/* Right Illustration (~43%, soft blended toward right edge without clipping) */}
            <div className="relative -mr-2 flex w-[42%] min-w-[126px] min-[375px]:min-w-[152px] min-[390px]:w-[44%] min-[390px]:min-w-[164px] min-[480px]:w-[45%] min-[480px]:min-w-[205px] items-center justify-end">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-full bg-[#CFE4FF]/60 blur-2xl"
              />
              <div
                className="relative aspect-[1.08/1] w-full overflow-hidden"
                style={{
                  maskImage:
                    "radial-gradient(ellipse 96% 94% at 54% 50%, #000 58%, transparent 100%)",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 96% 94% at 54% 50%, #000 58%, transparent 100%)",
                }}
              >
                <Image
                  src="/images/hero-india-network.png"
                  alt="Indian business leaders shaking hands around a connected digital map of India"
                  fill
                  sizes="(max-width: 767px) 46vw, 0px"
                  priority
                  className="select-none object-contain object-center"
                />
              </div>
            </div>
          </div>

          <p className="mt-4 w-full text-left text-[14.5px] leading-[1.55] text-[#3B4A63] min-[375px]:text-[15px] min-[414px]:text-[16px] min-[414px]:leading-[1.6]">
            {content.hero_subheadline}
          </p>

          <div className="mt-5 flex w-full flex-col gap-2.5 min-[375px]:gap-3">
            <Link
              href="/register"
              className="inline-flex h-[48px] min-[375px]:h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#FF7000] px-5 text-[14px] min-[375px]:text-[15px] font-semibold text-white shadow-[0_12px_28px_-4px_rgba(255,112,0,0.48)] transition-all duration-200 hover:bg-[#EA580C]"
            >
              <span>Enrol &amp; Unlock WhatsApp Groups</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link
              href="/package-details"
              className="inline-flex h-[48px] min-[375px]:h-[52px] w-full items-center justify-center gap-2 rounded-full border border-[#071B46]/50 bg-white/80 px-5 text-[14px] min-[375px]:text-[15px] font-semibold text-[#071B46] transition-colors duration-200 hover:bg-white"
            >
              <Play
                className="h-3.5 w-3.5 shrink-0 fill-[#071B46] text-[#071B46]"
                aria-hidden="true"
              />
              <span>View Membership Packages</span>
            </Link>
          </div>

          {/* Centered 3-Column Statistics with Icons Above Numbers */}
          <div className="mt-6 grid w-full grid-cols-3 items-stretch divide-x divide-slate-300/80 min-[375px]:mt-7">
            <div className="flex min-w-0 flex-col items-center px-1.5 text-center">
              <Users
                className="h-5 w-5 text-[#FF7000] min-[390px]:h-6 min-[390px]:w-6"
                aria-hidden="true"
              />
              <p className="mt-1.5 font-display text-[19px] font-extrabold leading-none text-[#071B46] min-[390px]:text-[22px]">
                2,400+
              </p>
              <p className="mt-1 text-[10.5px] font-medium leading-tight text-[#3B4A63] min-[390px]:text-[11.5px]">
                Active Business Founders
              </p>
            </div>

            <div className="flex min-w-0 flex-col items-center px-1.5 text-center">
              <svg
                viewBox="0 0 28 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 min-[390px]:h-6 min-[390px]:w-6"
                aria-hidden="true"
              >
                <rect x="4" y="15" width="4.5" height="9" rx="1.2" fill="#FF7000" />
                <rect x="11.5" y="10" width="4.5" height="14" rx="1.2" fill="#FF7000" />
                <rect x="19" y="5" width="4.5" height="19" rx="1.2" fill="#FF7000" />
              </svg>
              <p className="mt-1.5 font-display text-[19px] font-extrabold leading-none text-[#071B46] min-[390px]:text-[22px]">
                24+
              </p>
              <p className="mt-1 text-[10.5px] font-medium leading-tight text-[#3B4A63] min-[390px]:text-[11.5px]">
                States &amp; Metro Hubs
              </p>
            </div>

            <div className="flex min-w-0 flex-col items-center px-1.5 text-center">
              <svg
                viewBox="0 0 28 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-[#FF7000] min-[390px]:h-6 min-[390px]:w-6"
                aria-hidden="true"
              >
                <path
                  d="M23.5 13.5a9.5 9.5 0 0 1-14.07 8.33L4.5 23l1.2-4.6A9.5 9.5 0 1 1 23.5 13.5Z"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M11 10.7c.35 1.9 2.3 3.9 4.2 4.25l1.2-.95c.3-.22.72-.22 1.02 0l1.1.75c.32.22.42.65.2 1-.55.9-1.55 1.45-2.6 1.35-3.05-.35-6-3.3-6.35-6.35-.1-1.05.45-2.05 1.35-2.6.35-.22.78-.12 1 .2l.75 1.1c.22.3.22.72 0 1.02l-.87 1.23Z"
                  fill="currentColor"
                />
              </svg>
              <p className="mt-1.5 font-display text-[19px] font-extrabold leading-none text-[#071B46] min-[390px]:text-[22px]">
                Instant
              </p>
              <p className="mt-1 text-[10.5px] font-medium leading-tight text-[#3B4A63] min-[390px]:text-[11.5px]">
                WhatsApp Group Access
              </p>
            </div>
          </div>
        </div>

        {/* Tablet & Desktop Hero Layout (768px+ preserved with single-line stats & CTAs) */}
        <div className="relative hidden min-h-[700px] w-[94%] max-w-[1632px] items-center pb-14 pt-28 md:mx-auto md:flex lg:min-h-screen lg:w-[95%] lg:pb-16 lg:pt-32 2xl:w-[85%]">
          <div className="flex w-full flex-row items-center justify-between gap-4 lg:gap-4">
            {/* Left Column (~52%) */}
            <div className="relative z-10 w-[55%] lg:w-[52%]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FFB98A] bg-[#FFF4EB] px-3.5 py-1.5 text-[12px] font-medium text-[#071A3B] lg:px-4 lg:text-sm">
                <TrendingUp
                  className="h-4 w-4 shrink-0 text-[#FF6B00]"
                  aria-hidden="true"
                />
                <span>{content.hero_badge}</span>
              </div>

              <h1 className="mt-6 font-display text-[38px] font-extrabold leading-[1.06] tracking-[-0.025em] text-[#071A3B] lg:text-[48px] xl:text-[56px] 2xl:text-[67px]">
                {isDefaultHeadline ? (
                  <>
                    <span className="block lg:whitespace-nowrap">
                      Connect With Verified
                    </span>
                    <span className="block lg:whitespace-nowrap">
                      Business Owners Across
                    </span>
                    <span className="block lg:whitespace-nowrap">
                      Every City in{" "}
                      <span className="relative inline-block text-[#FF6B00]">
                        India
                        <svg
                          viewBox="0 0 180 18"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                          className="absolute -bottom-2 left-0 h-3 w-full sm:h-3.5"
                          preserveAspectRatio="none"
                        >
                          <path
                            d="M2 13.5C45 4 122 1.5 178 9C179 9.2 178.5 11.2 177 11.2C120 6 48 8.5 4 15.2C2 15.5 0.5 13.8 2 13.5Z"
                            fill="#FF6B00"
                          />
                        </svg>
                      </span>
                    </span>
                  </>
                ) : (
                  content.hero_headline
                )}
              </h1>

              <p className="mt-6 max-w-[720px] text-[16px] leading-[1.58] text-[#3B4A63] lg:mt-7 lg:text-[18px] xl:text-[20px] 2xl:text-[21px]">
                {content.hero_subheadline}
              </p>

              {/* Hero CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3 lg:mt-8 lg:flex-nowrap lg:gap-3.5 2xl:gap-4">
                <Link
                  href="/register"
                  className="inline-flex h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#FF6B00] px-5 text-[14px] font-semibold text-white shadow-[0_14px_34px_-4px_rgba(255,107,0,0.58)] transition-all duration-200 hover:bg-[#EA580C] hover:shadow-[0_18px_38px_-4px_rgba(255,107,0,0.68)] lg:h-[50px] lg:px-5 lg:text-[13.5px] xl:h-[54px] xl:px-6 xl:text-[14.5px] 2xl:px-7 2xl:text-[15px]"
                >
                  <span>Enrol &amp; Unlock WhatsApp Groups</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
                <Link
                  href="/package-details"
                  className="inline-flex h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#071A3B]/45 bg-white/80 px-5 text-[14px] font-semibold text-[#071A3B] transition-colors duration-200 hover:border-[#071A3B] hover:bg-white lg:h-[50px] lg:px-5 lg:text-[13.5px] xl:h-[54px] xl:px-6 xl:text-[14.5px] 2xl:px-7 2xl:text-[15px]"
                >
                  <Play
                    className="h-3.5 w-3.5 shrink-0 fill-[#071A3B] text-[#071A3B]"
                    aria-hidden="true"
                  />
                  <span>View Membership Packages</span>
                </Link>
              </div>

              {/* Bottom Horizontal Statistics (strictly 1 line on tablet & desktop) */}
              <div className="mt-10 flex flex-nowrap items-center gap-4 lg:mt-12 lg:gap-5 xl:mt-14 xl:gap-8 2xl:gap-11">
                <div className="flex shrink-0 items-center gap-2.5 lg:gap-3">
                  <Users
                    className="h-5 w-5 shrink-0 text-[#FF6B00] lg:h-6 lg:w-6 xl:h-7 xl:w-7"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="whitespace-nowrap font-display text-[22px] font-extrabold leading-none text-[#071A3B] lg:text-[26px] xl:text-[29px] 2xl:text-[32px]">
                      2,400+
                    </p>
                    <p className="mt-1 whitespace-nowrap text-[11px] font-medium text-[#3B4A63] lg:text-[12px] xl:text-[13px]">
                      Active Business Founders
                    </p>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="h-10 w-px shrink-0 bg-slate-300/80 xl:h-11"
                />

                <div className="flex shrink-0 items-center gap-2.5 lg:gap-3">
                  <svg
                    viewBox="0 0 28 28"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 shrink-0 lg:h-6 lg:w-6 xl:h-7 xl:w-7"
                    aria-hidden="true"
                  >
                    <rect x="4" y="15" width="4.5" height="9" rx="1.2" fill="#FF6B00" />
                    <rect x="11.5" y="10" width="4.5" height="14" rx="1.2" fill="#FF6B00" />
                    <rect x="19" y="5" width="4.5" height="19" rx="1.2" fill="#FF6B00" />
                  </svg>
                  <div>
                    <p className="whitespace-nowrap font-display text-[22px] font-extrabold leading-none text-[#071A3B] lg:text-[26px] xl:text-[29px] 2xl:text-[32px]">
                      24+
                    </p>
                    <p className="mt-1 whitespace-nowrap text-[11px] font-medium text-[#3B4A63] lg:text-[12px] xl:text-[13px]">
                      States &amp; Metro Hubs
                    </p>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="h-10 w-px shrink-0 bg-slate-300/80 xl:h-11"
                />

                <div className="flex shrink-0 items-center gap-2.5 lg:gap-3">
                  <svg
                    viewBox="0 0 28 28"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 shrink-0 text-[#FF6B00] lg:h-6 lg:w-6 xl:h-7 xl:w-7"
                    aria-hidden="true"
                  >
                    <path
                      d="M23.5 13.5a9.5 9.5 0 0 1-14.07 8.33L4.5 23l1.2-4.6A9.5 9.5 0 1 1 23.5 13.5Z"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M11 10.7c.35 1.9 2.3 3.9 4.2 4.25l1.2-.95c.3-.22.72-.22 1.02 0l1.1.75c.32.22.42.65.2 1-.55.9-1.55 1.45-2.6 1.35-3.05-.35-6-3.3-6.35-6.35-.1-1.05.45-2.05 1.35-2.6.35-.22.78-.12 1 .2l.75 1.1c.22.3.22.72 0 1.02l-.87 1.23Z"
                      fill="currentColor"
                    />
                  </svg>
                  <div>
                    <p className="whitespace-nowrap font-display text-[22px] font-extrabold leading-none text-[#071A3B] lg:text-[26px] xl:text-[29px] 2xl:text-[32px]">
                      Instant
                    </p>
                    <p className="mt-1 whitespace-nowrap text-[11px] font-medium text-[#3B4A63] lg:text-[12px] xl:text-[13px]">
                      WhatsApp Group Access
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (~48%): Seamless 3D Corporate India Network Illustration */}
            <div className="relative flex w-[45%] items-end justify-end lg:w-[48%]">
              <div className="relative w-full max-w-[700px] xl:max-w-[820px] 2xl:max-w-[880px] lg:-mr-10 lg:translate-y-4">
                <Image
                  src="/images/hero-india-network.png"
                  alt="Indian business leaders shaking hands around a connected digital map of India"
                  width={1180}
                  height={1050}
                  priority
                  className="h-auto w-full select-none object-contain"
                />
              </div>
            </div>
          </div>
        </div>
        {/* Subtle bottom reflective floor wash blending smoothly across hero bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(to_top,rgba(222,237,253,0.45)_0%,rgba(222,237,253,0)_100%)]"
        />
      </section>

      {/* Interactive City & Pan-India Preview */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <CityPreviewWidget groups={previewGroups} />
      </section>

      {/* Benefits Bento Grid + Instant Onboarding Flow */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Why Businesses Choose Us
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Built for Real B2B Referrals &amp; Regional Expansion
            </h2>
          </div>
          <Link
            href="/benefits"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            Explore all membership benefits
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: Globe2,
              title: "(A) Pan-India Network Access",
              desc: "Reach verified suppliers, distributors, and service buyers across 24+ Indian states from one central network.",
            },
            {
              icon: MapPin,
              title: "(B) Hyper-Local City & State Groups",
              desc: "Connect directly with founders in your exact city for local face-to-face deals, partnerships, and chapter meets.",
            },
            {
              icon: MessageCircle,
              title: "Instant Post-Payment Allocation",
              desc: "No waiting days for manual approval. Your matched WhatsApp group join links unlock immediately after payment.",
            },
            {
              icon: RefreshCw,
              title: "Zero-Friction Payment Recovery",
              desc: "If an internet drop or gateway glitch interrupts payment, resume instantly from a fresh retry screen without re-entering forms.",
            },
            {
              icon: Handshake,
              title: "Direct Founder-to-Founder Trust",
              desc: "Curated member profiles with business categories cut out spam and connect you with real decision-makers.",
            },
            {
              icon: Award,
              title: "Verified Growth Community",
              desc: "Weekly requirement threads, pitch spotlights, and cross-category collaborations designed to grow revenue.",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Preserved Instant Onboarding Flow */}
        <div className="mt-12 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                Instant Onboarding Flow
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                How {BRAND_CONFIG.name} Works
              </h3>
            </div>
            <span className="inline-flex w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              100% Automated
            </span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Choose Package & Register",
                desc: "Select your business category, State, and City in under 60 seconds.",
              },
              {
                step: "02",
                title: "Complete Secure Payment",
                desc: "Pay via UPI, Card, or NetBanking with built-in instant retry protection.",
              },
              {
                step: "03",
                title: "Join Pan-India + City WhatsApp Hubs",
                desc: "Immediately receive verified invite links for National & City groups.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-100 font-mono text-xs font-bold text-orange-700">
                  {item.step}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-2.5 rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{content.support_notice}</span>
          </div>
        </div>
      </section>

      {/* Packages Section */}
      <section className="border-y border-slate-200 bg-slate-100/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Membership Packages
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Simple, Transparent Plans for Every Stage
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Pick a membership tier below to unlock your Pan-India and city-level WhatsApp Business communities right after checkout.
            </p>
          </div>

          <div className="mt-12">
            <PackageCardsGrid packages={packages} />
          </div>
        </div>
      </section>

      {/* Social Proof / Industries + FAQ Preview */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Who Joins {BRAND_CONFIG.name}?
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900">
              Trusted Across 12+ High-Growth Sectors
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Whether you supply industrial machinery in Ahmedabad, run an IT agency in Bengaluru, or distribute FMCG in Kolkata, our location matrix puts you in the right room.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { icon: Building2, label: "MSME & Manufacturing" },
                { icon: Users, label: "Agencies & Consultants" },
                { icon: TrendingUp, label: "Traders & Distributors" },
                { icon: CheckCircle2, label: "SaaS & Tech Founders" },
              ].map((sector) => {
                const Icon = sector.icon;
                return (
                  <div
                    key={sector.label}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-semibold text-slate-800"
                  >
                    <Icon className="h-4 w-4 text-orange-500" />
                    {sector.label}
                  </div>
                );
              })}
            </div>

            <Link
              href="/community"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-orange-600"
            >
              View active city chapters
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-7">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-display text-2xl font-bold text-slate-900">
                Common Questions
              </h3>
              <Link
                href="/faq"
                className="text-sm font-semibold text-orange-600 hover:underline"
              >
                All FAQs →
              </Link>
            </div>
            <FaqAccordion items={DEFAULT_FAQS.slice(0, 4)} />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 px-6 py-12 text-center text-white shadow-xl sm:px-12">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Ready to Grow Across India &amp; Your City?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Complete your registration in 60 seconds and immediately unlock your Pan-India and regional WhatsApp Business groups.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-7 py-3.5 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Start Membership Registration
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              Talk to Our Team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-32 text-center text-sm text-slate-500">
          Loading IgniteHub network...
        </div>
      }
    >
      <DynamicHomepageSections />
    </Suspense>
  );
}
