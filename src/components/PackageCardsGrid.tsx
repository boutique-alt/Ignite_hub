import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle2, Sparkles } from "lucide-react";
import { PublicPackage } from "@/lib/content";
import { cn, formatInr } from "@/lib/utils";

interface PackageCardsGridProps {
  packages: PublicPackage[];
}

export function PackageCardsGrid({ packages }: PackageCardsGridProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {packages.map((pkg) => {
        const discount =
          pkg.originalPriceInInr && pkg.originalPriceInInr > pkg.priceInInr
            ? Math.round(
                ((pkg.originalPriceInInr - pkg.priceInInr) / pkg.originalPriceInInr) *
                  100
              )
            : 0;
        const meetupFeature = pkg.features.find((f) => /meetup/i.test(f));
        const otherFeatures = meetupFeature
          ? pkg.features.filter((f) => f !== meetupFeature)
          : pkg.features;

        return (
          <div
            key={pkg.id}
            className={cn(
              "relative flex flex-col justify-between rounded-3xl border p-7 transition-all",
              pkg.isFeatured
                ? "border-orange-500 bg-slate-900 text-white shadow-2xl shadow-slate-900/20 lg:-translate-y-2"
                : "border-slate-200 bg-white text-slate-900 shadow-sm hover:border-slate-300 hover:shadow-md"
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    pkg.isFeatured
                      ? "bg-orange-500 text-white"
                      : "bg-slate-100 text-slate-700"
                  )}
                >
                  {pkg.badgeText || pkg.billingLabel}
                </span>
                {discount > 0 && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                      pkg.isFeatured
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-emerald-50 text-emerald-700"
                    )}
                  >
                    <Sparkles className="h-3 w-3" />
                    Save {discount}%
                  </span>
                )}
              </div>

              <h3 className="mt-5 font-display text-2xl font-bold">{pkg.name}</h3>
              <p
                className={cn(
                  "mt-2 text-sm leading-relaxed",
                  pkg.isFeatured ? "text-slate-300" : "text-slate-600"
                )}
              >
                {pkg.tagline}
              </p>

              <div className="mt-6 flex items-baseline gap-2.5">
                <span className="font-display text-4xl font-extrabold tracking-tight">
                  {formatInr(pkg.priceInInr)}
                </span>
                {pkg.originalPriceInInr && pkg.originalPriceInInr > pkg.priceInInr && (
                  <span
                    className={cn(
                      "text-base line-through",
                      pkg.isFeatured ? "text-slate-500" : "text-slate-400"
                    )}
                  >
                    {formatInr(pkg.originalPriceInInr)}
                  </span>
                )}
                <span
                  className={cn(
                    "text-xs font-medium",
                    pkg.isFeatured ? "text-slate-400" : "text-slate-500"
                  )}
                >
                  / {pkg.billingLabel}
                </span>
              </div>

              {meetupFeature && (
                <div
                  className={cn(
                    "mt-5 flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-xs font-semibold",
                    pkg.isFeatured
                      ? "border-orange-400/35 bg-orange-500/15 text-orange-200"
                      : "border-orange-200 bg-[#FFF6EE] text-[#071A3B]"
                  )}
                >
                  <CalendarDays
                    className={cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      pkg.isFeatured ? "text-orange-400" : "text-[#FF6B00]"
                    )}
                  />
                  <span>{meetupFeature}</span>
                </div>
              )}

              <ul className="mt-6 space-y-3 border-t border-current/10 pt-6">
                {otherFeatures.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        pkg.isFeatured ? "text-orange-400" : "text-emerald-600"
                      )}
                    />
                    <span className={pkg.isFeatured ? "text-slate-200" : "text-slate-700"}>
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/register?package=${encodeURIComponent(pkg.slug)}`}
              className={cn(
                "mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all",
                pkg.isFeatured
                  ? "bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-500/25"
                  : "bg-slate-900 text-white hover:bg-orange-600"
              )}
            >
              Enrol in {pkg.name}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        );
      })}
    </div>
  );
}
