"use client";

import { useEffect, useState } from "react";
import { Eye, Mail, PhoneCall } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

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
  createdAt: string;
}

export function VisitorsInquiriesTab() {
  const [visitors, setVisitors] = useState<VisitorRow[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/visitors")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setVisitors(data.visitors || []);
          setInquiries(data.inquiries || []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
        Loading Visitor Analytics &amp; Inquiries...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Visitor Tracking Database */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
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
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {visitors.length} Tracked Sessions
          </span>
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
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visitors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No visitor sessions recorded yet. Browse the public site to see live tracking!
                  </td>
                </tr>
              ) : (
                visitors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      {v.capturedName ? (
                        <div>
                          <p className="font-semibold text-slate-900">{v.capturedName}</p>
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
                  </tr>
                ))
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
            inquiries.map((inq) => (
              <div key={inq.id} className="px-5 py-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-slate-900">
                    {inq.name} • {inq.phone} • {inq.email}
                  </p>
                  <span className="text-slate-500">
                    {inq.city || "India"} • {formatDateTime(inq.createdAt)}
                  </span>
                </div>
                <p className="mt-1.5 text-slate-600">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
