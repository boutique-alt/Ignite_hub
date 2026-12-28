import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { decodePreviewToken } from "@/lib/preview-token";
import { PaymentGatewayClient } from "@/components/PaymentGatewayClient";

export const metadata = {
  title: "Secure Checkout & Payment",
};

async function PaymentPageContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const params = await searchParams;
  const memberId = typeof params.memberId === "string" ? params.memberId : "";
  const previewParam = typeof params.preview === "string" ? params.preview : "";
  const isRetry = params.retry === "1";

  const previewMember = decodePreviewToken(previewParam);

  if (previewMember) {
    if (previewMember.paymentStatus === "PAID") {
      redirect(`/payment/status?preview=${encodeURIComponent(previewParam)}`);
    }
    return (
      <PaymentGatewayClient
        member={previewMember}
        isRetryMode={isRetry}
        previousReason={previewMember.failureReason}
        previewToken={previewParam}
      />
    );
  }

  const member =
    memberId && isDatabaseConfigured()
      ? await (async () => {
          await ensureDatabaseSeeded();
          return prisma.member.findUnique({
            where: { id: memberId },
            include: {
              paymentAttempts: { orderBy: { createdAt: "desc" }, take: 1 },
            },
          });
        })()
      : null;

  if (!member) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          No Active Registration Selected
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Complete the quick registration step first so we can match your City &amp; State WhatsApp Business groups.
        </p>
        <Link
          href="/register"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600"
        >
          Start Registration
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (member.paymentStatus === "PAID") {
    redirect(`/payment/status?memberId=${encodeURIComponent(member.id)}`);
  }

  return (
    <PaymentGatewayClient
      member={{
        id: member.id,
        registrationCode: member.registrationCode,
        fullName: member.fullName,
        businessName: member.businessName,
        email: member.email,
        phone: member.phone,
        state: member.state,
        city: member.city,
        packageName: member.packageNameSnapshot,
        amountInInr: member.amountInInr,
        paymentStatus: member.paymentStatus,
      }}
      isRetryMode={isRetry}
      previousReason={member.paymentAttempts[0]?.failureReason}
    />
  );
}

export default function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading checkout screen...
          </div>
        }
      >
        <PaymentPageContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
