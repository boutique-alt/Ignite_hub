"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowUpDown, Download, Search } from "lucide-react";
import { cn, formatDateTime, formatInr } from "@/lib/utils";

interface MemberRow {
  id: string;
  registrationCode: string;
  fullName: string;
  businessName: string;
  businessCategory: string;
  email: string;
  phone: string;
  state: string;
  city: string;
  packageNameSnapshot: string;
  amountInInr: number;
  paymentStatus: string;
  createdAt: string;
  paidAt: string | null;
}

interface MembersTabProps {
  onStatsChange?: (stats: {
    total: number;
    paidCount: number;
    unpaidCount: number;
    totalRevenue: number;
  }) => void;
}

const STATUS_BADGES: Record<string, string> = {
  PAID: "bg-emerald-100 text-emerald-800",
  PENDING: "bg-amber-100 text-amber-800",
  FAILED: "bg-rose-100 text-rose-800",
  INCOMPLETE: "bg-slate-200 text-slate-700",
};

export function MembersTab({ onStatsChange }: MembersTabProps) {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [stateFilter, setStateFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"createdAt" | "state" | "city" | "paymentStatus">(
    "createdAt"
  );
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    params.set("status", statusFilter);
    params.set("state", stateFilter);
    params.set("city", cityFilter);
    params.set("sortBy", sortBy);
    params.set("sortDir", sortDir);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    return params.toString();
  }, [statusFilter, stateFilter, cityFilter, sortBy, sortDir, searchQuery]);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/members?${buildQueryString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setMembers(data.members || []);
        setStates(data.facets?.states || []);
        setCities(data.facets?.cities || []);
        if (data.stats && onStatsChange) {
          onStatsChange(data.stats);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buildQueryString, onStatsChange]);

  const toggleSort = (column: "createdAt" | "state" | "city" | "paymentStatus") => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  };

  const exportUrl = `/api/admin/members/export?${buildQueryString()}`;

  return (
    <div className="space-y-5">
      {/* Filter & Export Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ALL", label: "All Members" },
            { id: "PAID", label: "Paid Members" },
            { id: "UNPAID", label: "Unpaid / Failed / Pending" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={cn(
                "rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors",
                statusFilter === tab.id
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, city..."
              className="rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs outline-none focus:border-orange-500"
            />
          </div>

          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            aria-label="Filter by State"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All States</option>
            {states.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            aria-label="Filter by City"
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="ALL">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <a
            href={exportUrl}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
        </div>
      </div>

      {/* Sortable Members Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3.5">Member &amp; Business</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleSort("state")}
                    className="inline-flex items-center gap-1 hover:text-orange-600"
                  >
                    State
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleSort("city")}
                    className="inline-flex items-center gap-1 hover:text-orange-600"
                  >
                    City
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3.5">Package</th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleSort("paymentStatus")}
                    className="inline-flex items-center gap-1 hover:text-orange-600"
                  >
                    Status
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleSort("createdAt")}
                    className="inline-flex items-center gap-1 hover:text-orange-600"
                  >
                    Registered
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-500">
                    Loading member directory...
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-500">
                    No members match the selected filters.
                  </td>
                </tr>
              ) : (
                members.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{m.fullName}</p>
                      <p className="text-xs text-slate-500">{m.businessName}</p>
                      <p className="font-mono text-[11px] text-slate-400">
                        {m.registrationCode}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-700">
                      <p className="font-mono">{m.phone}</p>
                      <p className="text-slate-500">{m.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-800">
                      {m.state}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-900">
                      {m.city}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-slate-900">
                        {m.packageNameSnapshot}
                      </p>
                      <p className="text-slate-500">{formatInr(m.amountInInr)}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          STATUS_BADGES[m.paymentStatus] || "bg-slate-100 text-slate-700"
                        )}
                      >
                        {m.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      {formatDateTime(m.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
