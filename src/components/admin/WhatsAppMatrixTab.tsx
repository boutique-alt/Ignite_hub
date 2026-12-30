"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  ExternalLink,
  Globe2,
  Layers,
  MapPin,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { INDIA_STATES_CITIES, getCitiesForState } from "@/lib/india-locations";
import { cn } from "@/lib/utils";

interface WhatsAppMatrixRow {
  id: string;
  scope: "PAN_INDIA" | "LOCATION" | "OTHER";
  state: string | null;
  city: string | null;
  groupName: string;
  description: string | null;
  inviteUrl: string;
  maxCapacity: number;
  joinClicks: number;
  isActive: boolean;
}

export function WhatsAppMatrixTab() {
  const [groups, setGroups] = useState<WhatsAppMatrixRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [scope, setScope] = useState<"PAN_INDIA" | "LOCATION" | "OTHER">("LOCATION");
  const [state, setState] = useState("West Bengal");
  const availableCities = useMemo(() => getCitiesForState(state), [state]);
  const [city, setCity] = useState("Kolkata");
  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [inviteUrl, setInviteUrl] = useState("");
  const [maxCapacity, setMaxCapacity] = useState(1024);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadGroups = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/whatsapp-matrix");
      if (!res.ok) return;
      const data = await res.json();
      setGroups(data.groups || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/whatsapp-matrix")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setGroups(data.groups || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setScope("LOCATION");
    setState("West Bengal");
    setCity("Kolkata");
    setGroupName("");
    setDescription("");
    setInviteUrl("");
    setMaxCapacity(1024);
  };

  const handleStateChange = (newState: string) => {
    setState(newState);
    const nextCities = getCitiesForState(newState);
    setCity(nextCities[0] || "Other");
  };

  const startEdit = (row: WhatsAppMatrixRow) => {
    setError("");
    setNotice("");
    setEditingId(row.id);
    setScope(row.scope);
    const nextState = row.state || "West Bengal";
    setState(nextState);
    setCity(row.city || getCitiesForState(nextState)[0] || "Other");
    setGroupName(row.groupName);
    setDescription(row.description || "");
    setInviteUrl(row.inviteUrl);
    setMaxCapacity(row.maxCapacity);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const isEdit = Boolean(editingId);
      const res = await fetch("/api/admin/whatsapp-matrix", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEdit ? { id: editingId } : { isActive: true }),
          scope,
          state: scope === "LOCATION" ? state : null,
          city: scope === "LOCATION" ? city : null,
          groupName,
          description: description || null,
          inviteUrl,
          maxCapacity,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save group");
      } else {
        setNotice(
          isEdit
            ? `Updated "${data.group.groupName}".`
            : `Added "${data.group.groupName}" to the location matrix.`
        );
        resetForm();
        await loadGroups();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (row: WhatsAppMatrixRow) => {
    setError("");
    await fetch("/api/admin/whatsapp-matrix", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, isActive: !row.isActive }),
    });
    await loadGroups();
  };

  const handleDelete = async (row: WhatsAppMatrixRow) => {
    setError("");
    setNotice("");
    const res = await fetch(
      `/api/admin/whatsapp-matrix?id=${encodeURIComponent(row.id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setConfirmDeleteId(null);
      if (editingId === row.id) resetForm();
      setNotice(`Removed "${row.groupName}" from matrix.`);
      await loadGroups();
    }
  };

  return (
    <div className="space-y-6">
      {/* Add / Edit Group Form */}
      <form
        onSubmit={handleSubmit}
        className={cn(
          "rounded-2xl border bg-white p-6 shadow-xs",
          editingId ? "border-orange-300" : "border-slate-200"
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              {editingId
                ? "Edit WhatsApp Group Allocation"
                : "Allocate WhatsApp Group Link to Location Matrix"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Paid members automatically unlock matching Pan-India and City/State WhatsApp invite/API links.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <X className="h-3.5 w-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
            {error}
          </div>
        )}

        {notice && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            {notice}
          </div>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Allocation Scope
            </label>
            <select
              value={scope}
              onChange={(e) =>
                setScope(e.target.value as "PAN_INDIA" | "LOCATION" | "OTHER")
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="LOCATION">(B) City / State Specific</option>
              <option value="PAN_INDIA">(A) Pan-India Hub</option>
              <option value="OTHER">(C) Other / Industry &amp; Special Interest</option>
            </select>
          </div>

          {scope === "LOCATION" && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  State
                </label>
                <select
                  value={state}
                  onChange={(e) => handleStateChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {INDIA_STATES_CITIES.map((entry) => (
                    <option key={entry.state} value={entry.state}>
                      {entry.state}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  City
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {!availableCities.includes(city) && (
                    <option value={city}>{city}</option>
                  )}
                  {availableCities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Max Member Capacity
            </label>
            <input
              type="number"
              min={10}
              max={5000}
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Group Name *
            </label>
            <input
              type="text"
              required
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. IgniteHub Surat Textile & Trade"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              WhatsApp Group Invite / API Link *
            </label>
            <input
              type="url"
              required
              value={inviteUrl}
              onChange={(e) => setInviteUrl(e.target.value)}
              placeholder="https://chat.whatsapp.com/..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Short Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional group focus"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
        >
          {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {saving
            ? "Saving..."
            : editingId
            ? "Save Group Changes"
            : "Add to WhatsApp Matrix"}
        </button>
      </form>

      {/* Matrix Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Scope &amp; Location</th>
                <th className="px-4 py-3">Group Name</th>
                <th className="px-4 py-3">WhatsApp Link</th>
                <th className="px-4 py-3">Clicks / Cap</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-xs text-slate-500"
                  >
                    Loading WhatsApp Matrix...
                  </td>
                </tr>
              ) : (
                groups.map((row) => (
                  <tr
                    key={row.id}
                    className={cn(
                      "hover:bg-slate-50/70",
                      editingId === row.id && "bg-orange-50/40"
                    )}
                  >
                    <td className="px-4 py-3 text-xs">
                      {row.scope === "PAN_INDIA" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 font-semibold text-orange-700">
                          <Globe2 className="h-3 w-3" />
                          Pan-India
                        </span>
                      ) : row.scope === "OTHER" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-700">
                          <Layers className="h-3 w-3" />
                          Other / Special Hub
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                          <MapPin className="h-3 w-3" />
                          {row.city}, {row.state}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-bold text-slate-900">
                        {row.groupName}
                      </p>
                      {row.description && (
                        <p className="text-[11px] text-slate-500 line-clamp-1">
                          {row.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={row.inviteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-700 hover:underline"
                      >
                        {row.inviteUrl.slice(0, 34)}...
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {row.joinClicks} / {row.maxCapacity}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(row)}
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          row.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        )}
                      >
                        {row.isActive ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(row)}
                          aria-label={`Edit ${row.groupName}`}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>

                        {confirmDeleteId === row.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(row)}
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
                            onClick={() => setConfirmDeleteId(row.id)}
                            aria-label={`Delete ${row.groupName}`}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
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
