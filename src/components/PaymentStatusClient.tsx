"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Globe2,
  Layers,
  MapPin,
  MessageCircle,
  Printer,
  RefreshCw,
} from "lucide-react";
import { PaymentGatewayClient } from "@/components/PaymentGatewayClient";
import { formatDateTime, formatInr } from "@/lib/utils";

interface WhatsAppItem {
  id: string;
  scope: string;
  state: string | null;
  city: string | null;
  groupName: string;
  description: string | null;
  inviteUrl: string;
}

interface PaymentStatusClientProps {
  member: {
    id: string;
    registrationCode: string;
    fullName: string;
    businessName: string;
    businessCategory: string;
    email: string;
    phone: string;
    state: string;
    city: string;
    packageName: string;
    amountInInr: number;
    paymentStatus: string;
    paidAt: string | null;
  };
  latestAttempt: {
    orderRef: string;
    paymentMethod: string | null;
    status: string;
    failureReason: string | null;
    createdAt: string;
  } | null;
  whatsappGroups: {
    panIndia: WhatsAppItem[];
    locationGroups: WhatsAppItem[];
    otherGroups?: WhatsAppItem[];
    hasExactCityMatch: boolean;
  } | null;
  previewToken?: string;
}

export function PaymentStatusClient({
  member,
  latestAttempt,
  whatsappGroups,
  previewToken,
}: PaymentStatusClientProps) {
  const [joinedIds, setJoinedIds] = useState<string[]>([]);

  const handleJoinClick = async (group: WhatsAppItem) => {
    setJoinedIds((prev) => (prev.includes(group.id) ? prev : [...prev, group.id]));
    fetch("/api/whatsapp/track-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ groupId: group.id, memberId: member.id }),
    }).catch(() => {});
    window.open(group.inviteUrl, "_blank", "noopener,noreferrer");
  };

  if (member.paymentStatus !== "PAID") {
    return (
      <div className="space-y-8">
        <div className="rounded-3xl border border-rose-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <AlertCircle className="h-6 w-6" />
              </div>
              <div>
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                  Payment {member.paymentStatus}
                </span>
                <h1 className="mt-1.5 font-display text-2xl font-bold text-slate-900">
                  Payment Was Not Completed — Retry Immediately Below
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  {latestAttempt?.failureReason ||
                    "Your transaction got stuck, failed, or remained incomplete at the payment gateway. Your registration is preserved below on this fresh payment screen."}
                </p>
                {latestAttempt && (
                  <p className="mt-2 font-mono text-xs text-slate-500">
                    Attempt Ref: {latestAttempt.orderRef} • Method:{" "}
                    {latestAttempt.paymentMethod || "N/A"}
                  </p>
                )}
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800">
              <RefreshCw className="h-3.5 w-3.5" />
              Instant Retry Active
            </span>
          </div>
        </div>

        {/* Embedded Fresh Payment Retry Screen (Page 3 requirement) */}
        <PaymentGatewayClient
          member={member}
          isRetryMode
          previousReason={latestAttempt?.failureReason}
          previewToken={previewToken}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Acknowledgement Receipt Card */}
      <div className="rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-col justify-between gap-6 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                Payment Verified &amp; Membership Active
              </span>
              <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                Welcome to IgniteHub, {member.fullName}!
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Your payment has been confirmed. Join your Pan-India and{" "}
                <span className="font-semibold text-slate-900">
                  {member.city}, {member.state}
                </span>{" "}
                WhatsApp Business groups directly below.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 print:hidden"
          >
            <Printer className="h-4 w-4" />
            Print Receipt
          </button>
        </div>

        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 p-4">
            <dt className="text-xs text-slate-500">Registration Code</dt>
            <dd className="mt-1 font-mono font-bold text-slate-900">
              {member.registrationCode}
            </dd>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <dt className="text-xs text-slate-500">Order Reference</dt>
            <dd className="mt-1 font-mono font-bold text-slate-900">
              {latestAttempt?.orderRef || "VERIFIED"}
            </dd>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <dt className="text-xs text-slate-500">Package &amp; Paid Amount</dt>
            <dd className="mt-1 font-bold text-emerald-700">
              {member.packageName} ({formatInr(member.amountInInr)})
            </dd>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <dt className="text-xs text-slate-500">Verified On</dt>
            <dd className="mt-1 font-semibold text-slate-900">
              {member.paidAt ? formatDateTime(member.paidAt) : "Just now"}
            </dd>
          </div>
        </dl>
      </div>

      {/* WhatsApp Groups Section: (A) Pan India & (B) City/State */}
      {whatsappGroups && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* (A) Pan-India Groups */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <Globe2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    (A) Pan-India WhatsApp Groups
                  </h2>
                  <p className="text-xs text-slate-500">
                    National B2B &amp; founder networking hubs
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                {whatsappGroups.panIndia.length} Unlocked
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {whatsappGroups.panIndia.map((g) => {
                const clicked = joinedIds.includes(g.id);
                return (
                  <div
                    key={g.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {g.groupName}
                      </p>
                      {g.description && (
                        <p className="mt-0.5 text-xs text-slate-500">{g.description}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinClick(g)}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {clicked ? "Re-open Group" : "Join WhatsApp"}
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* (B) Location Groups */}
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50/30 p-6 shadow-xs sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    (B) {member.city}, {member.state} Groups
                  </h2>
                  <p className="text-xs text-slate-600">
                    Matched automatically from our Location Matrix
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                {whatsappGroups.locationGroups.length} Matched
              </span>
            </div>

            <div className="mt-5 space-y-3">
              {whatsappGroups.locationGroups.length > 0 ? (
                whatsappGroups.locationGroups.map((g) => {
                  const clicked = joinedIds.includes(g.id);
                  return (
                    <div
                      key={g.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-200 bg-white p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                          {g.city}, {g.state}
                        </span>
                        <p className="font-display text-sm font-bold text-slate-900">
                          {g.groupName}
                        </p>
                        {g.description && (
                          <p className="mt-0.5 text-xs text-slate-500">
                            {g.description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleJoinClick(g)}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-4 w-4" />
                        {clicked ? "Re-open Group" : "Join WhatsApp"}
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-dashed border-emerald-300 bg-white p-5 text-sm text-slate-600">
                  Your Pan-India groups on the left are active immediately! Dedicated{" "}
                  <span className="font-semibold text-slate-900">
                    {member.city}, {member.state}
                  </span>{" "}
                  chapter onboarding will also be shared on your WhatsApp number{" "}
                  <span className="font-mono font-semibold">{member.phone}</span>.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* (C) Other / Specialized Industry & Category Hubs */}
      {whatsappGroups &&
        whatsappGroups.otherGroups &&
        whatsappGroups.otherGroups.length > 0 && (
          <div className="rounded-3xl border border-indigo-200 bg-indigo-50/30 p-6 shadow-xs sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    (C) Other Specialized &amp; Category WhatsApp Hubs
                  </h2>
                  <p className="text-xs text-slate-600">
                    Additional special-interest channels for startups, hiring &amp; member offers
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                {whatsappGroups.otherGroups.length} Unlocked
              </span>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {whatsappGroups.otherGroups.map((g) => {
                const clicked = joinedIds.includes(g.id);
                return (
                  <div
                    key={g.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-indigo-200 bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900">
                        {g.groupName}
                      </p>
                      {g.description && (
                        <p className="mt-0.5 text-xs text-slate-500">
                          {g.description}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinClick(g)}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {clicked ? "Re-open Group" : "Join WhatsApp"}
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
    </div>
  );
}
