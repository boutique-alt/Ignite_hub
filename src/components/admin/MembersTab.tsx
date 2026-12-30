"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpDown,
  CheckCircle2,
  Download,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  BUSINESS_CATEGORIES,
  INDIA_STATES_CITIES,
  getCitiesForState,
} from "@/lib/india-locations";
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
  packageId: string;
  packageNameSnapshot: string;
  amountInInr: number;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "INCOMPLETE" | string;
  createdAt: string;
  paidAt: string | null;
}

interface PackageOption {
  id: string;
  name: string;
  priceInInr: number;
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

interface MemberFormState {
  fullName: string;
  businessName: string;
  businessCategory: string;
  email: string;
  phone: string;
  state: string;
  city: string;
  packageId: string;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "INCOMPLETE";
}

function createEmptyForm(defaultPackageId: string): MemberFormState {
  return {
    fullName: "",
    businessName: "",
    businessCategory: BUSINESS_CATEGORIES[0],
    email: "",
    phone: "",
    state: "Maharashtra",
    city: "Mumbai",
    packageId: defaultPackageId,
    paymentStatus: "PENDING",
  };
}

export function MembersTab({ onStatsChange }: MembersTabProps) {
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [stateFilter, setStateFilter] = useState("ALL");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<
    "createdAt" | "state" | "city" | "paymentStatus"
  >("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [loading, setLoading] = useState(true);

  const [formMode, setFormMode] = useState<"closed" | "create" | "edit">("closed");
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [formState, setFormState] = useState<MemberFormState>(() =>
    createEmptyForm("")
  );
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const availableCities = useMemo(
    () => getCitiesForState(formState.state),
    [formState.state]
  );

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

  const reloadMembers = useCallback(async () => {
    const res = await fetch(`/api/admin/members?${buildQueryString()}`);
    if (!res.ok) return;
    const data = await res.json();
    setMembers(data.members || []);
    setStates(data.facets?.states || []);
    setCities(data.facets?.cities || []);
    if (data.stats && onStatsChange) {
      onStatsChange(data.stats);
    }
  }, [buildQueryString, onStatsChange]);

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

  useEffect(() => {
    let active = true;
    fetch("/api/admin/packages")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.packages) return;
        setPackages(data.packages);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleSort = (column: "createdAt" | "state" | "city" | "paymentStatus") => {
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir("asc");
    }
  };

  const openCreateForm = () => {
    setFeedback(null);
    setEditingMemberId(null);
    setFormState(createEmptyForm(packages[0]?.id || ""));
    setFormMode("create");
  };

  const openEditForm = (m: MemberRow) => {
    setFeedback(null);
    setEditingMemberId(m.id);
    setFormState({
      fullName: m.fullName,
      businessName: m.businessName,
      businessCategory: m.businessCategory,
      email: m.email,
      phone: m.phone,
      state: m.state,
      city: m.city,
      packageId: m.packageId || packages[0]?.id || "",
      paymentStatus:
        (["PENDING", "PAID", "FAILED", "INCOMPLETE"].includes(m.paymentStatus)
          ? m.paymentStatus
          : "PENDING") as MemberFormState["paymentStatus"],
    });
    setFormMode("edit");
  };

  const handleStateSelect = (nextState: string) => {
    const nextCities = getCitiesForState(nextState);
    setFormState((prev) => ({
      ...prev,
      state: nextState,
      city: nextCities.includes(prev.city) ? prev.city : nextCities[0] || "Other",
    }));
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const isEdit = formMode === "edit" && editingMemberId;
      const res = await fetch("/api/admin/members", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEdit ? { id: editingMemberId, ...formState } : formState
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Unable to save member record.",
        });
        setSaving(false);
        return;
      }

      setFormMode("closed");
      setEditingMemberId(null);
      setFeedback({
        type: "success",
        text: isEdit
          ? `Updated member "${data.member.fullName}".`
          : `Added member "${data.member.fullName}" (${data.member.registrationCode}).`,
      });
      await reloadMembers();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving member record.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickMarkPaid = async (m: MemberRow) => {
    setBusyId(m.id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/members", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: m.id, paymentStatus: "PAID" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Unable to mark member as Paid.",
        });
      } else {
        setFeedback({
          type: "success",
          text: `Marked "${m.fullName}" as PAID.`,
        });
        await reloadMembers();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteMember = async (m: MemberRow) => {
    setBusyId(m.id);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/admin/members?id=${encodeURIComponent(m.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Unable to delete member.",
        });
      } else {
        setConfirmDeleteId(null);
        setFeedback({
          type: "success",
          text: `Deleted member "${m.fullName}".`,
        });
        await reloadMembers();
      }
    } finally {
      setBusyId(null);
    }
  };

  const exportUrl = `/api/admin/members/export?${buildQueryString()}`;

  return (
    <div className="space-y-5">
      {/* Filter & Action Bar */}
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

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-600"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Member
          </button>

          <a
            href={exportUrl}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </a>
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            "rounded-xl border px-4 py-3 text-xs font-semibold",
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          )}
        >
          {feedback.text}
        </div>
      )}

      {/* Create / Edit Member Drawer Card */}
      {formMode !== "closed" && (
        <form
          onSubmit={handleFormSubmit}
          className="rounded-2xl border border-orange-200 bg-white p-6 shadow-xs"
        >
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                {formMode === "edit"
                  ? "Edit Member & Payment Details"
                  : "Manually Add New Member"}
              </h3>
              <p className="text-xs text-slate-500">
                Changes sync immediately with Supabase and update paid/unpaid revenue counters.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormMode("closed")}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close member form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formState.fullName}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, fullName: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Business Name *
              </label>
              <input
                type="text"
                required
                value={formState.businessName}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, businessName: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Business Category *
              </label>
              <select
                value={formState.businessCategory}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, businessCategory: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {!BUSINESS_CATEGORIES.includes(formState.businessCategory) && (
                  <option value={formState.businessCategory}>
                    {formState.businessCategory}
                  </option>
                )}
                {BUSINESS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Email *
              </label>
              <input
                type="email"
                required
                value={formState.email}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, email: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Phone / WhatsApp *
              </label>
              <input
                type="text"
                required
                value={formState.phone}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, phone: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                State *
              </label>
              <select
                value={formState.state}
                onChange={(e) => handleStateSelect(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {!INDIA_STATES_CITIES.some((s) => s.state === formState.state) && (
                  <option value={formState.state}>{formState.state}</option>
                )}
                {INDIA_STATES_CITIES.map((entry) => (
                  <option key={entry.state} value={entry.state}>
                    {entry.state}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                City *
              </label>
              <select
                value={formState.city}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, city: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {!availableCities.includes(formState.city) && (
                  <option value={formState.city}>{formState.city}</option>
                )}
                {availableCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Membership Package *
              </label>
              <select
                required
                value={formState.packageId}
                onChange={(e) =>
                  setFormState((p) => ({ ...p, packageId: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
              >
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} ({formatInr(pkg.priceInInr)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Payment Status *
              </label>
              <select
                value={formState.paymentStatus}
                onChange={(e) =>
                  setFormState((p) => ({
                    ...p,
                    paymentStatus: e.target.value as MemberFormState["paymentStatus"],
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="PENDING">PENDING</option>
                <option value="PAID">PAID</option>
                <option value="FAILED">FAILED</option>
                <option value="INCOMPLETE">INCOMPLETE</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setFormMode("closed")}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-orange-500 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : formMode === "edit"
                ? "Save Changes"
                : "Create Member"}
            </button>
          </div>
        </form>
      )}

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
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-xs text-slate-500"
                  >
                    Loading member directory...
                  </td>
                </tr>
              ) : members.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-xs text-slate-500"
                  >
                    No members match the selected filters.
                  </td>
                </tr>
              ) : (
                members.map((m) => {
                  const isBusy = busyId === m.id;
                  const confirmingDelete = confirmDeleteId === m.id;
                  return (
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
                            STATUS_BADGES[m.paymentStatus] ||
                              "bg-slate-100 text-slate-700"
                          )}
                        >
                          {m.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {formatDateTime(m.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {m.paymentStatus !== "PAID" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleQuickMarkPaid(m)}
                              title="Mark as Paid"
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Paid
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => openEditForm(m)}
                            aria-label={`Edit ${m.fullName}`}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          {confirmingDelete ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDeleteMember(m)}
                                className="rounded-lg bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(m.id)}
                              aria-label={`Delete ${m.fullName}`}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
