import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, CheckCircle2, CreditCard, ShieldCheck } from "lucide-react";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { decodePreviewToken } from "@/lib/preview-token";
import { formatInr } from "@/lib/utils";

export const metadata = {
  title: "Registration Confirmed — Proceed to Payment",
};

async function ThankYouContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const params = await searchParams;
  const memberId = typeof params.memberId === "string" ? params.memberId : "";
  const previewParam = typeof params.preview === "string" ? params.preview : "";

  const previewMember = decodePreviewToken(previewParam);

  let memberData: {
    id: string;
    registrationCode: string;
    fullName: string;
    businessName: string;
    state: string;
    city: string;
    packageName: string;
    amountInInr: number;
    paymentStatus: string;
  } | null = null;

  if (previewMember) {
    memberData = previewMember;
  } else if (memberId && isDatabaseConfigured()) {
    await ensureDatabaseSeeded();
    const dbMember = await prisma.member.findUnique({ where: { id: memberId } });
    if (dbMember) {
      memberData = {
        id: dbMember.id,
        registrationCode: dbMember.registrationCode,
        fullName: dbMember.fullName,
        businessName: dbMember.businessName,
        state: dbMember.state,
        city: dbMember.city,
        packageName: dbMember.packageNameSnapshot,
        amountInInr: dbMember.amountInInr,
        paymentStatus: dbMember.paymentStatus,
      };
    }
  }

  if (!memberData) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Registration Record Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Start a fresh membership registration to receive your registration ID and unlock WhatsApp Business groups.
        </p>
        <Link
          href="/register"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Go to Registration
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const nextQuery = previewParam
    ? `preview=${encodeURIComponent(previewParam)}`
    : `memberId=${encodeURIComponent(memberData.id)}`;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <span className="mt-4 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
          Step 2 of 3 • Registration Saved
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-slate-900">
          Thank You, {memberData.fullName}!
        </h1>
        <p className="mt-2 max-w-lg text-sm text-slate-600">
          Your business registration is saved. Complete your payment on the next screen to immediately unlock Pan-India &amp;{" "}
          <span className="font-semibold text-slate-900">
            {memberData.city}, {memberData.state}
          </span>{" "}
          WhatsApp Business groups.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Registration Code</dt>
            <dd className="font-mono font-bold text-slate-900">
              {memberData.registrationCode}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Business Name</dt>
            <dd className="font-semibold text-slate-900">{memberData.businessName}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Location</dt>
            <dd className="font-semibold text-slate-900">
              {memberData.city}, {memberData.state}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Package &amp; Fee</dt>
            <dd className="font-semibold text-orange-600">
              {memberData.packageName} • {formatInr(memberData.amountInInr)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <Link
          href={
            memberData.paymentStatus === "PAID"
              ? `/payment/status?${nextQuery}`
              : `/payment?${nextQuery}`
          }
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 text-sm font-semibold text-white shadow-md shadow-orange-500/20 hover:bg-orange-600"
        >
          <CreditCard className="h-4 w-4" />
          {memberData.paymentStatus === "PAID"
            ? "View Payment Receipt & WhatsApp Groups"
            : `Proceed to Payment (${formatInr(memberData.amountInInr)})`}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500">
        <ShieldCheck className="h-4 w-4 text-emerald-600" />
        Safe Checkout: If a payment ever fails or stalls, you can retry without losing your registration.
      </p>
    </div>
  );
}

export default function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading registration summary...
          </div>
        }
      >
        <ThankYouContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
