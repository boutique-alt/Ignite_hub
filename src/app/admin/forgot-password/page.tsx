"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Loader2, MailCheck } from "lucide-react";

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSentMessage(null);

    try {
      const res = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to request reset right now.");
        setLoading(false);
        return;
      }
      setSentMessage(
        data.message ||
          "If an active administrator account matches this email, a password reset link has been sent."
      );
      setLoading(false);
    } catch {
      setError("Network error while sending password reset request.");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#071A3B] text-white">
            <KeyRound className="h-6 w-6 text-[#FF6B00]" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#071A3B]">
            Reset Admin Password
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter your verified administrator email to receive a 15-minute reset link.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {sentMessage ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <div className="flex items-start gap-2.5">
                <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="font-semibold">Check Your Inbox</p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                    {sentMessage}
                  </p>
                  <p className="mt-2 text-xs text-emerald-700">
                    If email delivery is not configured yet, ask a Super Admin to generate a reset link from the Team &amp; Security tab.
                  </p>
                </div>
              </div>
            </div>
            <Link
              href="/admin/login"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#071A3B] text-sm font-semibold text-white transition hover:bg-[#0D2859]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Admin Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Administrator Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ignitehub.in"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B00] text-sm font-semibold text-white shadow-sm transition hover:bg-[#E56000] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Reset Link...
                </>
              ) : (
                "Send Reset Link"
              )}
            </button>
          </form>
        )}

        <div className="mt-5 border-t border-slate-100 pt-4 text-center">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#071A3B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
