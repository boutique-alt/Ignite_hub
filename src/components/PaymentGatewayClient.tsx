"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Building,
  CheckCircle2,
  CreditCard,
  Lock,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Wallet,
  XCircle,
} from "lucide-react";
import { cn, formatInr } from "@/lib/utils";

type PaymentMethod = "UPI" | "CARD" | "NETBANKING" | "WALLET";

interface PaymentGatewayClientProps {
  member: {
    id: string;
    registrationCode: string;
    fullName: string;
    businessName: string;
    email: string;
    phone: string;
    state: string;
    city: string;
    packageName: string;
    amountInInr: number;
    paymentStatus: string;
  };
  isRetryMode?: boolean;
  previousReason?: string | null;
  previewToken?: string;
}

const METHODS: Array<{
  id: PaymentMethod;
  label: string;
  subtitle: string;
  icon: typeof Smartphone;
}> = [
  {
    id: "UPI",
    label: "UPI / QR Instant Pay",
    subtitle: "GPay, PhonePe, Paytm, BHIM",
    icon: Smartphone,
  },
  {
    id: "CARD",
    label: "Credit / Debit Card",
    subtitle: "Visa, Mastercard, RuPay",
    icon: CreditCard,
  },
  {
    id: "NETBANKING",
    label: "NetBanking",
    subtitle: "HDFC, ICICI, SBI, Axis & more",
    icon: Building,
  },
  {
    id: "WALLET",
    label: "Digital Wallets",
    subtitle: "Paytm, Amazon Pay, PhonePe",
    icon: Wallet,
  },
];

export function PaymentGatewayClient({
  member,
  isRetryMode = false,
  previousReason,
  previewToken,
}: PaymentGatewayClientProps) {
  const router = useRouter();
  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [processingOutcome, setProcessingOutcome] = useState<
    "SUCCESS" | "FAILED" | "CANCELLED" | null
  >(null);
  const [error, setError] = useState("");

  const handlePaymentAction = async (
    outcome: "SUCCESS" | "FAILED" | "CANCELLED"
  ) => {
    setError("");
    setProcessingOutcome(outcome);

    try {
      const res = await fetch("/api/payments/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: member.id,
          paymentMethod: method,
          outcome,
          previewToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reach payment processor");
        setProcessingOutcome(null);
        return;
      }

      if (data.redirectUrl) {
        router.push(data.redirectUrl);
      } else if (outcome === "SUCCESS") {
        router.push(`/payment/status?memberId=${encodeURIComponent(member.id)}`);
      } else {
        router.push(
          `/payment/status?memberId=${encodeURIComponent(member.id)}&attempt=${encodeURIComponent(
            data.orderRef
          )}`
        );
      }
      router.refresh();
    } catch {
      setError("Network error contacting payment processor. Please retry.");
      setProcessingOutcome(null);
    }
  };

  return (
    <div className="space-y-6">
      {(isRetryMode ||
        member.paymentStatus === "FAILED" ||
        member.paymentStatus === "INCOMPLETE") && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-display text-sm font-bold">
              Fresh Payment Screen Ready — Retry Without Re-Entering Details
            </p>
            <p className="mt-1 text-xs text-amber-800">
              {previousReason
                ? `Previous attempt notice: ${previousReason}. `
                : "Your previous payment was incomplete or interrupted at the gateway. "}
              Select any payment method below to complete your enrolment.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                <Lock className="h-3 w-3" />
                {isRetryMode ? "Fresh Payment Retry Checkout" : "Step 3 of 3 • Secure Payment"}
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
                Choose Payment Method
              </h2>
            </div>
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-600">
              Demo Gateway
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {METHODS.map((item) => {
              const Icon = item.icon;
              const selected = method === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMethod(item.id)}
                  className={cn(
                    "flex items-start gap-3 rounded-2xl border p-4 text-left transition-all",
                    selected
                      ? "border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/20"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      selected
                        ? "bg-orange-500 text-white"
                        : "bg-slate-100 text-slate-700"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.label}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{item.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-7 space-y-3 border-t border-slate-100 pt-6">
            <button
              type="button"
              disabled={processingOutcome !== null}
              onClick={() => handlePaymentAction("SUCCESS")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-4 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {processingOutcome === "SUCCESS"
                ? "Verifying Payment & Unlocking Groups..."
                : `Pay ${formatInr(member.amountInInr)} via ${method} (Simulate Success)`}
            </button>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={processingOutcome !== null}
                onClick={() => handlePaymentAction("FAILED")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-60"
              >
                <XCircle className="h-4 w-4" />
                {processingOutcome === "FAILED"
                  ? "Simulating Failure..."
                  : "Test Payment Failure Flow"}
              </button>
              <button
                type="button"
                disabled={processingOutcome !== null}
                onClick={() => handlePaymentAction("CANCELLED")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-60"
              >
                <RefreshCw className="h-4 w-4" />
                {processingOutcome === "CANCELLED"
                  ? "Simulating Stuck Drop..."
                  : "Test Stuck / Incomplete Flow"}
              </button>
            </div>
            <p className="text-center text-[11px] text-slate-500">
              Interactive Gateway Simulator active — plug in Razorpay/Cashfree API keys in{" "}
              <code className="font-mono">.env</code> when going live.
            </p>
          </div>
        </div>

        {/* Order Summary */}
        <aside className="rounded-3xl bg-slate-900 p-7 text-white lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-orange-400">
            Order Summary
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold">
            {member.packageName}
          </h3>
          <p className="mt-1 font-mono text-xs text-slate-400">
            Reg ID: {member.registrationCode}
          </p>

          <div className="mt-5 space-y-2.5 border-y border-slate-800 py-5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Member</span>
              <span className="font-medium text-right">{member.fullName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Business</span>
              <span className="font-medium text-right">{member.businessName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">City / State</span>
              <span className="font-medium text-right">
                {member.city}, {member.state}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-400">Phone</span>
              <span className="font-medium text-right">{member.phone}</span>
            </div>
          </div>

          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-sm text-slate-300">Total Payable</span>
            <span className="font-display text-3xl font-extrabold text-orange-400">
              {formatInr(member.amountInInr)}
            </span>
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-slate-800/80 p-3.5 text-xs text-slate-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Immediately after payment, Pan-India &amp; {member.city} WhatsApp Business group join links unlock on screen.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
