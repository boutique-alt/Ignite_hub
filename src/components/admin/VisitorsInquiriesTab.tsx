"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  Mail,
  PhoneCall,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { cn, formatDateTime } from "@/lib/utils";

interface VisitorRow {
  id: string;
  firstPage: string;
  lastPage: string;
  visitCount: number;
  popupShownCount: number;
  leadCaptured: boolean;
  capturedName: string | null;
  capturedPhone: string | null;
  capturedCity: string | null;
  convertedMemberId: string | null;
  updatedAt: string;
}

interface InquiryRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string | null;
  message: string;
  status: "NEW" | "REVIEWED" | string;
  createdAt: string;
}

export function VisitorsInquiriesTab() {
  const [visitors, setVisitors] = useState<VisitorRow[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const reloadAll = useCallback(async () => {
    const res = await fetch("/api/admin/visitors");
    if (!res.ok) return;
    const data = await res.json();
    setVisitors(data.visitors || []);
    setInquiries(data.inquiries || []);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/visitors")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setVisitors(data.visitors || []);
          setInquiries(data.inquiries || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleInquiryStatus = async (inq: InquiryRow) => {
    const nextStatus = inq.status === "REVIEWED" ? "NEW" : "REVIEWED";
    setBusyKey(`inquiry:${inq.id}`);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/visitors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: inq.id, status: nextStatus }),
      });
      if (res.ok) {
        setFeedback(`Inquiry from ${inq.name} marked as ${nextStatus}.`);
        await reloadAll();
      }
    } finally {
      setBusyKey(null);
    }
  };

  const deleteRecord = async (type: "visitor" | "inquiry", id: string) => {
    const key = `${type}:${id}`;
    setBusyKey(key);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/visitors?type=${encodeURIComponent(type)}&id=${encodeURIComponent(
          id
        )}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setConfirmDeleteKey(null);
        setFeedback(
          type === "inquiry"
            ? "Deleted contact inquiry."
            : "Deleted visitor tracking record."
        );
        await reloadAll();
      }
    } finally {
      setBusyKey(null);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
        Loading Visitor Analytics &amp; Inquiries...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {feedback}
        </div>
      )}

      {/* Visitor Tracking Database */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-orange-500" />
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Visitor Tracking &amp; Pop-up Lead Recovery
              </h2>
              <p className="text-xs text-slate-500">
                Visitors who browsed without completing signup receive recurring pop-ups; quick leads appear here.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {visitors.length} Sessions
            </span>
            <a
              href="/api/admin/visitors/export?onlyLeads=true"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export Leads CSV
            </a>
            <a
              href="/api/admin/visitors/export"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              All CSV
            </a>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Visitor / Lead</th>
                <th className="px-4 py-3">Pages Browsed</th>
                <th className="px-4 py-3">Visits / Popups</th>
                <th className="px-4 py-3">Conversion State</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visitors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No visitor sessions recorded yet. Browse the public site to see live tracking!
                  </td>
                </tr>
              ) : (
                visitors.map((v) => {
                  const key = `visitor:${v.id}`;
                  const confirming = confirmDeleteKey === key;
                  const busy = busyKey === key;
                  return (
                    <tr key={v.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        {v.capturedName ? (
                          <div>
                            <p className="font-semibold text-slate-900">
                              {v.capturedName}
                            </p>
                            <p className="inline-flex items-center gap-1 text-slate-600">
                              <PhoneCall className="h-3 w-3" />
                              {v.capturedPhone} • {v.capturedCity}
                            </p>
                          </div>
                        ) : (
                          <span className="font-mono text-slate-500">{v.id}</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        First: <span className="font-mono">{v.firstPage}</span> • Last:{" "}
                        <span className="font-mono">{v.lastPage}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-700">
                        {v.visitCount} views / {v.popupShownCount} popups
                      </td>
                      <td className="px-4 py-3">
                        {v.convertedMemberId ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                            Registered Member
                          </span>
                        ) : v.leadCaptured ? (
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
                            Popup Lead (Unpaid)
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-600">
                            Unregistered Visitor
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        {formatDateTime(v.updatedAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {confirming ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => deleteRecord("visitor", v.id)}
                              className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(null)}
                              className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setConfirmDeleteKey(key)}
                            aria-label={`Delete visitor ${v.id}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Contact Inquiries */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <Mail className="h-5 w-5 text-slate-900" />
          <h2 className="font-display text-base font-bold text-slate-900">
            Contact Us Inquiries ({inquiries.length})
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {inquiries.length === 0 ? (
            <p className="px-5 py-8 text-center text-xs text-slate-500">
              No contact form submissions yet.
            </p>
          ) : (
            inquiries.map((inq) => {
              const key = `inquiry:${inq.id}`;
              const confirming = confirmDeleteKey === key;
              const busy = busyKey === key;
              const reviewed = inq.status === "REVIEWED";

              return (
                <div key={inq.id} className="px-5 py-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                          reviewed
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        )}
                      >
                        {inq.status || "NEW"}
                      </span>
                      <p className="font-semibold text-slate-900">
                        {inq.name} • {inq.phone} • {inq.email}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">
                        {inq.city || "India"} • {formatDateTime(inq.createdAt)}
                      </span>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => toggleInquiryStatus(inq)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold",
                          reviewed
                            ? "border border-slate-200 text-slate-600 hover:bg-slate-50"
                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        )}
                      >
                        {reviewed ? (
                          <>
                            <RotateCcw className="h-3 w-3" />
                            Reopen
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3 w-3" />
                            Mark Reviewed
                          </>
                        )}
                      </button>

                      {confirming ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => deleteRecord("inquiry", inq.id)}
                            className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteKey(null)}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmDeleteKey(key)}
                          aria-label={`Delete inquiry from ${inq.name}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 text-slate-600">{inq.message}</p>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
