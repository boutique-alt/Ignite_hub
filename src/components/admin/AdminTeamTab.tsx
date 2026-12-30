"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  KeyRound,
  Loader2,
  LockOpen,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

interface AdminAccount {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "MANAGER" | string;
  isActive: boolean;
  failedAttempts: number;
  lockedUntil: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

interface AuditEntry {
  id: string;
  adminEmail: string;
  action: string;
  details: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export function AdminTeamTab() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentAdminId, setCurrentAdminId] = useState("");
  const [currentRole, setCurrentRole] = useState("");
  const [admins, setAdmins] = useState<AdminAccount[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"MANAGER" | "SUPER_ADMIN">("MANAGER");
  const [submitting, setSubmitting] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [generatedLink, setGeneratedLink] = useState<{
    label: string;
    url: string;
    emailSent?: boolean;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchTeam = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/team");
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to load admin team data.");
        setLoading(false);
        return;
      }
      setError(null);
      setCurrentAdminId(data.currentAdminId || "");
      setCurrentRole(data.currentRole || "");
      setAdmins(data.admins || []);
      setAuditLogs(data.auditLogs || []);
      setLoading(false);
    } catch {
      setError("Network error while loading admin team.");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/team")
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          setError(data.error || "Unable to load admin team data.");
          setLoading(false);
          return;
        }
        setError(null);
        setCurrentAdminId(data.currentAdminId || "");
        setCurrentRole(data.currentRole || "");
        setAdmins(data.admins || []);
        setAuditLogs(data.auditLogs || []);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Network error while loading admin team.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setGeneratedLink(null);

    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add administrator.");
        setSubmitting(false);
        return;
      }

      setName("");
      setEmail("");
      setRole("MANAGER");
      if (data.inviteUrl) {
        setGeneratedLink({
          label: `24-hour Activation Link for ${data.admin.email}`,
          url: data.inviteUrl,
          emailSent: data.emailSent,
        });
      }
      setSubmitting(false);
      await fetchTeam();
    } catch {
      setError("Network error while creating admin invite.");
      setSubmitting(false);
    }
  }

  async function handleUpdateAdmin(
    id: string,
    payload: {
      isActive?: boolean;
      role?: "SUPER_ADMIN" | "MANAGER";
      unlock?: boolean;
      issueResetLink?: boolean;
    },
    targetEmail?: string
  ) {
    setActionBusyId(id);
    setError(null);
    setGeneratedLink(null);

    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Update failed.");
        setActionBusyId(null);
        return;
      }

      if (data.resetUrl) {
        setGeneratedLink({
          label: `1-hour Password Reset Link for ${targetEmail || data.admin.email}`,
          url: data.resetUrl,
        });
      }
      setActionBusyId(null);
      await fetchTeam();
    } catch {
      setError("Network error updating administrator.");
      setActionBusyId(null);
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-12 text-sm text-slate-500">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-orange-500" />
        Loading administrator team &amp; security audit logs...
      </div>
    );
  }

  const isSuperAdmin = currentRole === "SUPER_ADMIN";

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {generatedLink && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-emerald-900">
                {generatedLink.label}
              </p>
              <p className="mt-0.5 text-xs text-emerald-700">
                {generatedLink.emailSent
                  ? "Email sent via Resend. You can also copy this secure one-time link below."
                  : "Copy and share this one-time secure link privately with the team member:"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyUrl(generatedLink.url)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy Link"}
            </button>
          </div>
          <p className="mt-2 break-all rounded-lg bg-white px-3 py-2 font-mono text-xs text-slate-700">
            {generatedLink.url}
          </p>
        </div>
      )}

      {/* Invite New Admin */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Team Administrators &amp; Access Control
            </h2>
            <p className="text-xs text-slate-500">
              Invite multiple co-admins using one-time setup links. Disabled accounts lose dashboard and API access immediately.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isSuperAdmin
                ? "bg-orange-50 text-orange-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Your Role: {currentRole || "ADMIN"}
          </span>
        </div>

        {isSuperAdmin ? (
          <form onSubmit={handleInvite} className="grid gap-3 sm:grid-cols-4">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="co-admin@company.in"
              className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as "MANAGER" | "SUPER_ADMIN")}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            >
              <option value="MANAGER">Manager (Operations &amp; CMS)</option>
              <option value="SUPER_ADMIN">Super Admin (Full Team Control)</option>
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              Invite Admin
            </button>
          </form>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            <ShieldAlert className="mr-1.5 inline h-4 w-4" />
            Only a <strong>SUPER_ADMIN</strong> can invite new administrators, change roles, or revoke access.
          </div>
        )}
      </div>

      {/* Team Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Active &amp; Disabled Administrators ({admins.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Administrator</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Last Sign-In</th>
                {isSuperAdmin && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admins.map((admin) => {
                const isSelf = admin.id === currentAdminId;
                const isLocked =
                  Boolean(admin.lockedUntil) &&
                  new Date(admin.lockedUntil as string) > new Date();
                const busy = actionBusyId === admin.id;

                return (
                  <tr key={admin.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {admin.name} {isSelf && <span className="text-xs text-orange-600">(You)</span>}
                      </p>
                      <p className="text-xs text-slate-500">{admin.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {admin.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {!admin.isActive ? (
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                          Disabled
                        </span>
                      ) : isLocked ? (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          Locked ({admin.failedAttempts} fails)
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {admin.lastLoginAt
                        ? new Date(admin.lastLoginAt).toLocaleString("en-IN")
                        : "Never"}
                    </td>
                    {isSuperAdmin && (
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                          {(isLocked || admin.failedAttempts > 0) && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleUpdateAdmin(admin.id, { unlock: true }, admin.email)
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                            >
                              <LockOpen className="h-3.5 w-3.5" />
                              Unlock
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              handleUpdateAdmin(
                                admin.id,
                                { issueResetLink: true },
                                admin.email
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            Reset Link
                          </button>

                          {!isSelf && (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handleUpdateAdmin(
                                    admin.id,
                                    {
                                      role:
                                        admin.role === "SUPER_ADMIN"
                                          ? "MANAGER"
                                          : "SUPER_ADMIN",
                                    },
                                    admin.email
                                  )
                                }
                                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                              >
                                {admin.role === "SUPER_ADMIN"
                                  ? "Make Manager"
                                  : "Make Super Admin"}
                              </button>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  handleUpdateAdmin(
                                    admin.id,
                                    { isActive: !admin.isActive },
                                    admin.email
                                  )
                                }
                                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                                  admin.isActive
                                    ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                                    : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                }`}
                              >
                                {admin.isActive ? "Disable" : "Enable"}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Recent Security &amp; Operations Audit Log
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Admin Email</th>
                <th className="px-5 py-3">Event</th>
                <th className="px-5 py-3">Details</th>
                <th className="px-5 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-slate-500">
                    No security audit events recorded yet.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap px-5 py-2.5 text-slate-500">
                      {new Date(log.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="px-5 py-2.5 font-medium text-slate-800">
                      {log.adminEmail}
                    </td>
                    <td className="px-5 py-2.5">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 text-slate-600">{log.details || "—"}</td>
                    <td className="px-5 py-2.5 font-mono text-slate-500">
                      {log.ipAddress || "—"}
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
