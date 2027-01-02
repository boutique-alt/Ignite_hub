"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  Layers,
  Lock,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { PublicPackage } from "@/lib/content";
import {
  BUSINESS_CATEGORIES,
  INDIA_STATES_CITIES,
  getCitiesForState,
} from "@/lib/india-locations";
import { cn, formatInr } from "@/lib/utils";

interface RegistrationFormProps {
  packages: PublicPackage[];
  initialPackageSlug?: string;
  initialState?: string;
  initialCity?: string;
  initialName?: string;
  initialPhone?: string;
}

export function RegistrationForm({
  packages,
  initialPackageSlug,
  initialState,
  initialCity,
  initialName,
  initialPhone,
}: RegistrationFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryPackage = searchParams.get("package") || initialPackageSlug;

  const defaultPackage = useMemo(() => {
    if (queryPackage) {
      const normalized = queryPackage.toLowerCase();
      const matched = packages.find(
        (p) =>
          p.slug.toLowerCase() === normalized ||
          p.id.toLowerCase() === normalized
      );
      if (matched) return matched;
    }
    return packages.find((p) => p.isFeatured) || packages[0];
  }, [packages, queryPackage]);

  const validInitialState = useMemo(() => {
    if (
      initialState &&
      INDIA_STATES_CITIES.some(
        (s) => s.state.toLowerCase() === initialState.toLowerCase()
      )
    ) {
      return (
        INDIA_STATES_CITIES.find(
          (s) => s.state.toLowerCase() === initialState.toLowerCase()
        )?.state || "Maharashtra"
      );
    }
    return "Maharashtra";
  }, [initialState]);

  const [manualPackageId, setManualPackageId] = useState<string | null>(null);
  const selectedPackageId = manualPackageId ?? defaultPackage?.id ?? "";
  const [fullName, setFullName] = useState(initialName || "");
  const [businessName, setBusinessName] = useState("");
  const [businessCategory, setBusinessCategory] = useState(BUSINESS_CATEGORIES[0]);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(initialPhone || "");
  const [state, setState] = useState(validInitialState);

  const citiesForSelectedState = useMemo(() => getCitiesForState(state), [state]);
  const [city, setCity] = useState(() => {
    if (initialCity && citiesForSelectedState.includes(initialCity)) {
      return initialCity;
    }
    return citiesForSelectedState.includes("Mumbai")
      ? "Mumbai"
      : citiesForSelectedState[0] || "Mumbai";
  });

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const activePackage =
    packages.find((p) => p.id === selectedPackageId) || packages[0];

  const handleStateChange = (newState: string) => {
    setState(newState);
    const nextCities = getCitiesForState(newState);
    setCity(nextCities[0] || "Other");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!acceptedTerms) {
      setError(
        "Please agree to the Terms of Service and community guidelines before continuing."
      );
      return;
    }
    setSubmitting(true);

    const visitorId =
      typeof window !== "undefined"
        ? window.localStorage.getItem("ignitehub_visitor_id") || undefined
        : undefined;

    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          businessName,
          businessCategory,
          email,
          phone,
          state,
          city,
          packageId: activePackage?.id,
          visitorId,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Please check your registration details");
        setSubmitting(false);
        return;
      }

      if (data.previewToken) {
        router.push(`/thank-you?preview=${encodeURIComponent(data.previewToken)}`);
      } else {
        router.push(`/thank-you?memberId=${encodeURIComponent(data.memberId)}`);
      }
    } catch {
      setError("Network error while saving registration. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7"
      >
        <div>
          <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
            Step 1 of 3 • Member Registration
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Enrol Your Business
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Your State and City determine which local WhatsApp Business groups unlock after payment.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Select Membership Package *
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            {packages.map((pkg) => {
              const selected = pkg.id === activePackage?.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => setManualPackageId(pkg.id)}
                  className={cn(
                    "relative rounded-2xl border p-3.5 text-left transition-all",
                    selected
                      ? "border-2 border-[#FF6B00] bg-[#FFF4EC] shadow-md shadow-orange-500/15 ring-2 ring-orange-500/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  )}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <p className="text-xs font-semibold text-slate-500">
                      {pkg.badgeText || pkg.billingLabel}
                    </p>
                    {selected && (
                      <span className="rounded-full bg-[#FF6B00] px-2 py-0.5 text-[10px] font-bold text-white">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-display text-sm font-bold text-slate-900">
                    {pkg.name}
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold text-orange-600">
                    {formatInr(pkg.priceInInr)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Aarav Kulkarni"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Business / Brand Name *
            </label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Kulkarni Ventures Pvt Ltd"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Business Category *
            </label>
            <select
              value={businessCategory}
              onChange={(e) => setBusinessCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            >
              {BUSINESS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              WhatsApp / Mobile Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9820123456"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Email Address *
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="founder@yourcompany.in"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              State *
            </label>
            <select
              value={state}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            >
              {INDIA_STATES_CITIES.map((entry) => (
                <option key={entry.state} value={entry.state}>
                  {entry.state}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600">
              City *
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            >
              {citiesForSelectedState.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Terms Agreement & Confidentiality Notice */}
        <div className="space-y-3 pt-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              required
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-orange-500 accent-[#FF6B00] focus:ring-orange-500"
            />
            <span>
              I agree to the{" "}
              <Link
                href="/terms"
                target="_blank"
                className="font-semibold text-[#FF6B00] hover:underline"
              >
                Terms of Service
              </Link>{" "}
              and community guidelines.
            </span>
          </label>

          <div className="rounded-xl border-l-4 border-[#FF6B00] bg-[#FEF4EC] px-4 py-3 text-xs leading-relaxed text-slate-700">
            The information shared here is strictly confidential and will be used solely for community onboarding and verification purposes.
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF6B00] px-6 py-4 text-sm font-semibold text-white shadow-md shadow-orange-500/20 transition-all hover:bg-[#E56000] disabled:opacity-60"
        >
          {submitting ? "Submitting Details..." : "Submit Details & Continue"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {/* Live Summary Sidebar */}
      <aside className="space-y-5 lg:col-span-5">
        {activePackage && (
          <div className="rounded-3xl bg-slate-900 p-7 text-white shadow-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-orange-400">
              Selected Package Summary
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold">{activePackage.name}</h2>
            <p className="mt-1 text-sm text-slate-300">{activePackage.tagline}</p>

            <div className="mt-5 flex items-baseline gap-2.5 border-y border-slate-800 py-4">
              <span className="font-display text-4xl font-extrabold">
                {formatInr(activePackage.priceInInr)}
              </span>
              {activePackage.originalPriceInInr && (
                <span className="text-sm text-slate-500 line-through">
                  {formatInr(activePackage.originalPriceInInr)}
                </span>
              )}
              <span className="text-xs text-slate-400">/ {activePackage.billingLabel}</span>
            </div>

            <ul className="mt-5 space-y-2.5">
              {activePackage.features.map((feat, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            What Unlocks Immediately After Payment
          </h3>
          <div className="flex items-start gap-3">
            <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
            <p className="text-sm text-slate-600">
              <span className="font-semibold text-slate-900">(A) Pan-India Groups:</span>{" "}
              Direct join links for national B2B, Trade &amp; Services groups.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <p className="text-sm text-slate-600">
              <span className="font-semibold text-slate-900">
                (B) {city}, {state} Groups:
              </span>{" "}
              Local city &amp; state WhatsApp Business groups matched to your selection.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Layers className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <p className="text-sm text-slate-600">
              <span className="font-semibold text-slate-900">
                (C) Other / Specialized Hubs:
              </span>{" "}
              Curated category groups for startups, hiring, partner offers &amp; collaborations.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            <Lock className="h-4 w-4 shrink-0 text-slate-500" />
            <span>
              <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-emerald-600" />
              Payment Retry Guarantee: If payment stalls, your registration stays saved.
            </span>
          </div>
        </div>
      </aside>
    </div>
  );
}
