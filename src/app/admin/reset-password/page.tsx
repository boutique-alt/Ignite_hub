"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token || token.length < 20) {
      setError("Invalid or missing reset token. Request a new link.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update password.");
        setLoading(false);
        return;
      }
      setSuccess(true);
      setLoading(false);
    } catch {
      setError("Network error while resetting password.");
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">Password Updated</p>
              <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                Your administrator password has been saved and any account lockouts have been cleared. You can sign in now.
              </p>
            </div>
          </div>
        </div>
        <Link
          href="/admin/login"
          className="flex h-11 w-full items-center justify-center rounded-xl bg-[#FF6B00] text-sm font-semibold text-white transition hover:bg-[#E56000]"
        >
          Continue to Admin Sign In
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      {!token && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
          Missing token in URL. Open the complete invite or reset link you received.
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          New Password
        </label>
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="Minimum 8 chars with letters & numbers"
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Confirm New Password
        </label>
        <input
          type="password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your new password"
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !token}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B00] text-sm font-semibold text-white shadow-sm transition hover:bg-[#E56000] disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving Password...
          </>
        ) : (
          "Set New Password"
        )}
      </button>
    </form>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#071A3B] text-white">
            <ShieldCheck className="h-6 w-6 text-[#FF6B00]" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#071A3B]">
            Set Admin Password
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Choose a strong password for your IgniteHub administrator account.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="flex items-center justify-center py-6 text-sm text-slate-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading reset form...
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>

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
