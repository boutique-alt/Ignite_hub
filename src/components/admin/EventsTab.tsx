"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Calendar,
  MapPin,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CommunityEventRow {
  id: string;
  title: string;
  eventType: "WEBINAR" | "MEETUP" | "WORKSHOP" | string;
  eventDateLabel: string;
  locationLabel: string;
  description: string;
  registrationUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

export function EventsTab() {
  const [events, setEvents] = useState<CommunityEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [eventType, setEventType] = useState<"WEBINAR" | "MEETUP" | "WORKSHOP">(
    "WEBINAR"
  );
  const [eventDateLabel, setEventDateLabel] = useState("");
  const [locationLabel, setLocationLabel] = useState("Online / Pan-India");
  const [description, setDescription] = useState("");
  const [registrationUrl, setRegistrationUrl] = useState("/register");
  const [isFeatured, setIsFeatured] = useState(false);
  const [sortOrder, setSortOrder] = useState(10);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/events");
      if (!res.ok) return;
      const data = await res.json();
      setEvents(data.events || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/events")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) {
          setEvents(data.events || []);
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
    setTitle("");
    setEventType("WEBINAR");
    setEventDateLabel("");
    setLocationLabel("Online / Pan-India");
    setDescription("");
    setRegistrationUrl("/register");
    setIsFeatured(false);
    setSortOrder(10);
  };

  const startEdit = (ev: CommunityEventRow) => {
    setError("");
    setNotice("");
    setEditingId(ev.id);
    setTitle(ev.title);
    setEventType(
      (["WEBINAR", "MEETUP", "WORKSHOP"].includes(ev.eventType)
        ? ev.eventType
        : "WEBINAR") as "WEBINAR" | "MEETUP" | "WORKSHOP"
    );
    setEventDateLabel(ev.eventDateLabel);
    setLocationLabel(ev.locationLabel);
    setDescription(ev.description);
    setRegistrationUrl(ev.registrationUrl || "/register");
    setIsFeatured(ev.isFeatured);
    setSortOrder(ev.sortOrder);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const isEdit = Boolean(editingId);
      const res = await fetch("/api/admin/events", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isEdit ? { id: editingId } : { isActive: true }),
          title,
          eventType,
          eventDateLabel,
          locationLabel,
          description,
          registrationUrl: registrationUrl || "/register",
          isFeatured,
          sortOrder,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save event");
      } else {
        setNotice(
          isEdit
            ? `Updated event "${data.event.title}".`
            : `Published event "${data.event.title}" on /community.`
        );
        resetForm();
        await loadEvents();
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (ev: CommunityEventRow) => {
    setError("");
    await fetch("/api/admin/events", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: ev.id, isActive: !ev.isActive }),
    });
    await loadEvents();
  };

  const handleDelete = async (ev: CommunityEventRow) => {
    setError("");
    setNotice("");
    const res = await fetch(
      `/api/admin/events?id=${encodeURIComponent(ev.id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setConfirmDeleteId(null);
      if (editingId === ev.id) resetForm();
      setNotice(`Deleted event "${ev.title}".`);
      await loadEvents();
    }
  };

  return (
    <div className="space-y-6">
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
                ? "Edit Community Event"
                : "Create Community Event, Webinar or Meetup"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Published events appear directly on the public Community &amp; Events page (`/community`).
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
          <div className="lg:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Event Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Monthly Pan-India Founder Growth Mixer"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Event Format
            </label>
            <select
              value={eventType}
              onChange={(e) =>
                setEventType(
                  e.target.value as "WEBINAR" | "MEETUP" | "WORKSHOP"
                )
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="WEBINAR">Webinar</option>
              <option value="MEETUP">Networking Meetup</option>
              <option value="WORKSHOP">Workshop</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Schedule / Date Label *
            </label>
            <input
              type="text"
              required
              value={eventDateLabel}
              onChange={(e) => setEventDateLabel(e.target.value)}
              placeholder="e.g. Every Friday • 6:00 PM IST"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Location / Mode *
            </label>
            <input
              type="text"
              required
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              placeholder="Online or Pune / Mumbai"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Join / RSVP Link
            </label>
            <input
              type="text"
              value={registrationUrl}
              onChange={(e) => setRegistrationUrl(e.target.value)}
              placeholder="/register or https://..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Sort Order
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              Featured Event Badge
            </label>
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Description *
          </label>
          <textarea
            rows={2}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief details on speakers, format, and takeaways for members"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
          />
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
            ? "Save Event Changes"
            : "Add Community Event"}
        </button>
      </form>

      {/* Events Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-3">Format &amp; Schedule</th>
                <th className="px-4 py-3">Event Details</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">
                    Loading Community Events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">
                    No community events configured yet.
                  </td>
                </tr>
              ) : (
                events.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-[#071A3B]">
                        <Calendar className="h-3 w-3 text-orange-500" />
                        {ev.eventType}
                      </span>
                      <p className="mt-1 font-medium text-slate-700">
                        {ev.eventDateLabel}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-bold text-slate-900">
                        {ev.title}
                        {ev.isFeatured && (
                          <span className="ml-2 rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-700">
                            Featured
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500 line-clamp-2">
                        {ev.description}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        {ev.locationLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(ev)}
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          ev.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-600"
                        )}
                      >
                        {ev.isActive ? "Active" : "Paused"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(ev)}
                          aria-label={`Edit ${ev.title}`}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>

                        {confirmDeleteId === ev.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(ev)}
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
                            onClick={() => setConfirmDeleteId(ev.id)}
                            aria-label={`Delete ${ev.title}`}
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
