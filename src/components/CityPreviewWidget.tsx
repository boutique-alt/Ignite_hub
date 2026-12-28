"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe2, Lock, MapPin, MessageCircle } from "lucide-react";
import { INDIA_STATES_CITIES, getCitiesForState } from "@/lib/india-locations";

interface GroupPreview {
  id: string;
  scope: string;
  state: string | null;
  city: string | null;
  groupName: string;
  description: string | null;
}

interface CityPreviewWidgetProps {
  groups: GroupPreview[];
}

export function CityPreviewWidget({ groups }: CityPreviewWidgetProps) {
  const [selectedState, setSelectedState] = useState("West Bengal");
  const cities = useMemo(() => getCitiesForState(selectedState), [selectedState]);
  const [selectedCity, setSelectedCity] = useState("Kolkata");

  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    const nextCities = getCitiesForState(newState);
    setSelectedCity(nextCities[0] || "Other");
  };

  const panIndiaGroups = useMemo(
    () => groups.filter((g) => g.scope === "PAN_INDIA"),
    [groups]
  );

  const locationGroups = useMemo(() => {
    const exact = groups.filter(
      (g) =>
        g.scope === "LOCATION" &&
        g.state?.toLowerCase() === selectedState.toLowerCase() &&
        g.city?.toLowerCase() === selectedCity.toLowerCase()
    );
    const stateFallback = groups.filter(
      (g) =>
        g.scope === "LOCATION" &&
        g.state?.toLowerCase() === selectedState.toLowerCase() &&
        !exact.some((e) => e.id === g.id)
    );
    return [...exact, ...stateFallback];
  }, [groups, selectedState, selectedCity]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <MessageCircle className="h-3.5 w-3.5" />
            Live WhatsApp Group Matrix Preview
          </span>
          <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
            Check Active Business Groups in Your City
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Select your State and City to preview the Pan-India &amp; local WhatsApp Business hubs unlocked immediately after payment.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:w-[400px] lg:shrink-0">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              State
            </label>
            <select
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-orange-500 focus:bg-white"
            >
              {INDIA_STATES_CITIES.map((entry) => (
                <option key={entry.state} value={entry.state}>
                  {entry.state}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              City
            </label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-orange-500 focus:bg-white"
            >
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe2 className="h-5 w-5 text-orange-500" />
              <h4 className="font-display text-base font-bold text-slate-900">
                (A) Pan-India Groups ({panIndiaGroups.length})
              </h4>
            </div>
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700">
              Included
            </span>
          </div>
          <ul className="mt-4 space-y-2.5">
            {panIndiaGroups.map((g) => (
              <li
                key={g.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{g.groupName}</p>
                    {g.description && (
                      <p className="text-xs text-slate-500 line-clamp-1">{g.description}</p>
                    )}
                  </div>
                </div>
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-emerald-600" />
              <h4 className="font-display text-base font-bold text-slate-900">
                (B) {selectedCity}, {selectedState} Groups
              </h4>
            </div>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              {locationGroups.length > 0 ? `${locationGroups.length} Matched` : "Regional Allocation"}
            </span>
          </div>

          <ul className="mt-4 space-y-2.5">
            {locationGroups.length > 0 ? (
              locationGroups.map((g) => (
                <li
                  key={g.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200/70 bg-white px-3.5 py-2.5"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{g.groupName}</p>
                      <p className="text-xs text-slate-500">
                        {g.city}, {g.state}
                      </p>
                    </div>
                  </div>
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                </li>
              ))
            ) : (
              <li className="rounded-xl border border-dashed border-emerald-300 bg-white p-4 text-sm text-slate-600">
                Members from <span className="font-semibold text-slate-900">{selectedCity}</span> receive instant access to all Pan-India Hubs + dedicated <span className="font-semibold text-slate-900">{selectedState}</span> regional WhatsApp group allocation upon enrolment.
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row">
        <p className="text-xs text-slate-500">
          Direct WhatsApp invite links unlock immediately after payment verification.
        </p>
        <Link
          href={`/register?state=${encodeURIComponent(selectedState)}&city=${encodeURIComponent(
            selectedCity
          )}`}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
        >
          Join {selectedCity} &amp; Pan-India Network
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
