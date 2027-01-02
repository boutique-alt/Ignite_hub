"use client";

import { useEffect, useRef, useState, useCallback, FormEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, BellRing, CheckCircle2, Sparkles, X } from "lucide-react";
import { INDIA_STATES_CITIES } from "@/lib/india-locations";

const VISITOR_KEY = "ignitehub_visitor_id";
const POPUP_COOLDOWN_KEY = "ignitehub_popup_last_shown_at";
const BOOTSTRAP_CACHE_KEY = "ignitehub_bootstrap_cache";
const BOOTSTRAP_TTL_MS = 2 * 60 * 1000;
const POPUP_INTERVAL_MS = 45 * 1000; // Recurring prompt every 45s across pages if user hasn't registered

function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = `vis_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

export function VisitorPopupManager() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isConverted, setIsConverted] = useState(false);
  const [popupTitle, setPopupTitle] = useState(
    "Unlock Pan-India & Your City Business Groups Today"
  );
  const [popupSubtitle, setPopupSubtitle] = useState(
    "Complete your quick membership registration to access Pan-India and city-specific WhatsApp Business communities."
  );

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Mumbai");
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isAdminRoute = pathname.startsWith("/admin");
  const isFunnelOrAdmin =
    isAdminRoute ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/thank-you") ||
    pathname.startsWith("/payment");

  useEffect(() => {
    if (isAdminRoute) return;
    let active = true;

    try {
      const cachedRaw = window.sessionStorage.getItem(BOOTSTRAP_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw) as {
          popupTitle?: string;
          popupSubtitle?: string;
          expiresAt?: number;
        };
        if (cached.expiresAt && cached.expiresAt > Date.now()) {
          queueMicrotask(() => {
            if (!active || !mountedRef.current) return;
            if (cached.popupTitle) setPopupTitle(cached.popupTitle);
            if (cached.popupSubtitle) setPopupSubtitle(cached.popupSubtitle);
          });
          return () => {
            active = false;
          };
        }
      }
    } catch {
      // Ignore storage errors
    }

    fetch("/api/public/bootstrap")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !mountedRef.current) return;
        if (data?.popupTitle) setPopupTitle(data.popupTitle);
        if (data?.popupSubtitle) setPopupSubtitle(data.popupSubtitle);
        try {
          window.sessionStorage.setItem(
            BOOTSTRAP_CACHE_KEY,
            JSON.stringify({
              popupTitle: data?.popupTitle,
              popupSubtitle: data?.popupSubtitle,
              expiresAt: Date.now() + BOOTSTRAP_TTL_MS,
            })
          );
        } catch {
          // Ignore storage errors
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAdminRoute]);

  const trackAction = useCallback(
    async (
      action: "pageview" | "popup_shown" | "popup_dismissed" | "lead_capture",
      extra?: { capturedName?: string; capturedPhone?: string; capturedCity?: string }
    ) => {
      const visitorId = getOrCreateVisitorId();
      if (!visitorId) return null;
      try {
        const res = await fetch("/api/visitors/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            visitorId,
            page: pathname,
            action,
            ...extra,
          }),
        });
        if (!res.ok) return null;
        return (await res.json()) as { isConverted?: boolean };
      } catch {
        return null;
      }
    },
    [pathname]
  );

  useEffect(() => {
    if (isAdminRoute) return;
    let cancelled = false;

    async function trackAndSchedule() {
      const dedupeKey = `ignitehub_tracked_${pathname}`;
      let shouldSkipTrack = false;
      try {
        const lastTrack = Number(window.sessionStorage.getItem(dedupeKey) || "0");
        if (Date.now() - lastTrack < 3000) {
          shouldSkipTrack = true;
        } else {
          window.sessionStorage.setItem(dedupeKey, String(Date.now()));
        }
      } catch {
        // Ignore storage errors
      }

      if (!shouldSkipTrack) {
        const result = await trackAction("pageview");
        if (cancelled || !mountedRef.current) return;
        if (result?.isConverted) {
          setIsConverted(true);
          return;
        }
      }

      if (isFunnelOrAdmin || isConverted) {
        return;
      }

      const lastShownRaw = window.sessionStorage.getItem(POPUP_COOLDOWN_KEY);
      const lastShown = lastShownRaw ? Number(lastShownRaw) : 0;
      const elapsed = Date.now() - lastShown;
      const delay = lastShown === 0 ? 12000 : Math.max(8000, POPUP_INTERVAL_MS - elapsed);

      const timer = window.setTimeout(() => {
        if (cancelled || !mountedRef.current) return;
        window.sessionStorage.setItem(POPUP_COOLDOWN_KEY, String(Date.now()));
        setOpen(true);
        void trackAction("popup_shown");
      }, delay);

      return () => window.clearTimeout(timer);
    }

    let cleanupTimer: (() => void) | undefined;
    trackAndSchedule().then((fn) => {
      cleanupTimer = fn;
    });

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 4 && !isFunnelOrAdmin && !isConverted) {
        const lastShownRaw = window.sessionStorage.getItem(POPUP_COOLDOWN_KEY);
        const lastShown = lastShownRaw ? Number(lastShownRaw) : 0;
        if (Date.now() - lastShown > 20000) {
          window.sessionStorage.setItem(POPUP_COOLDOWN_KEY, String(Date.now()));
          setOpen(true);
          void trackAction("popup_shown");
        }
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      cancelled = true;
      if (cleanupTimer) cleanupTimer();
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [pathname, isAdminRoute, isFunnelOrAdmin, isConverted, trackAction]);

  const handleDismiss = () => {
    setOpen(false);
    window.sessionStorage.setItem(POPUP_COOLDOWN_KEY, String(Date.now()));
    void trackAction("popup_dismissed");
  };

  const handleQuickSaveAndContinue = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitting(true);
    await trackAction("lead_capture", {
      capturedName: name.trim(),
      capturedPhone: phone.trim(),
      capturedCity: city,
    });
    setSubmitting(false);
    setSubmittedNotice(true);
    window.setTimeout(() => {
      setOpen(false);
      router.push(
        `/register?name=${encodeURIComponent(name.trim())}&phone=${encodeURIComponent(
          phone.trim()
        )}&city=${encodeURIComponent(city)}`
      );
    }, 650);
  };

  if (!open || isFunnelOrAdmin || isConverted) {
    return null;
  }

  const allMajorCities = Array.from(
    new Set(INDIA_STATES_CITIES.flatMap((s) => s.cities.filter((c) => c !== "Other")))
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ignite-popup-title"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="bg-slate-900 px-6 py-5 text-white">
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close registration popup"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 px-3 py-1 text-xs font-semibold text-orange-300">
            <BellRing className="h-3.5 w-3.5" />
            Membership Registration Reminder
          </div>
          <h3 id="ignite-popup-title" className="mt-3 font-display text-xl font-bold leading-snug">
            {popupTitle}
          </h3>
          <p className="mt-1.5 text-sm text-slate-300">{popupSubtitle}</p>
        </div>

        <div className="p-6">
          {submittedNotice ? (
            <div className="flex flex-col items-center py-6 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              <p className="mt-3 font-display text-lg font-bold text-slate-900">
                Details Saved! Redirecting to Enrolment...
              </p>
            </div>
          ) : (
            <form onSubmit={handleQuickSaveAndContinue} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aarav Kulkarni"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Your City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                  >
                    {allMajorCities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {submitting ? "Saving..." : "Continue to Registration & WhatsApp Groups"}
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push("/register");
                  }}
                  className="font-medium text-orange-600 hover:underline"
                >
                  Open Full Registration Form →
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="hover:text-slate-800"
                >
                  Remind me later
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
