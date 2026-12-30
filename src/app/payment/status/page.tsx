import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { getMatchingWhatsAppGroups } from "@/lib/content";
import { decodePreviewToken } from "@/lib/preview-token";
import { PaymentStatusClient } from "@/components/PaymentStatusClient";

export const metadata = {
  title: "Payment Acknowledgement & WhatsApp Groups",
};

async function PaymentStatusLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const params = await searchParams;
  const memberId = typeof params.memberId === "string" ? params.memberId : "";
  const previewParam = typeof params.preview === "string" ? params.preview : "";

  const previewMember = decodePreviewToken(previewParam);

  if (previewMember) {
    const whatsappGroups =
      previewMember.paymentStatus === "PAID"
        ? await getMatchingWhatsAppGroups(previewMember.state, previewMember.city)
        : null;

    return (
      <PaymentStatusClient
        member={{
          id: previewMember.id,
          registrationCode: previewMember.registrationCode,
          fullName: previewMember.fullName,
          businessName: previewMember.businessName,
          businessCategory: previewMember.businessCategory,
          email: previewMember.email,
          phone: previewMember.phone,
          state: previewMember.state,
          city: previewMember.city,
          packageName: previewMember.packageName,
          amountInInr: previewMember.amountInInr,
          paymentStatus: previewMember.paymentStatus,
          paidAt: previewMember.paidAt || null,
        }}
        latestAttempt={{
          orderRef: previewMember.orderRef,
          paymentMethod: previewMember.paymentMethod || null,
          status:
            previewMember.paymentStatus === "PAID"
              ? "SUCCESS"
              : previewMember.paymentStatus,
          failureReason: previewMember.failureReason || null,
          createdAt: previewMember.paidAt || "2026-12-28T00:00:00.000Z",
        }}
        whatsappGroups={
          whatsappGroups
            ? {
                panIndia: whatsappGroups.panIndia.map((g) => ({
                  id: g.id,
                  scope: g.scope,
                  state: g.state,
                  city: g.city,
                  groupName: g.groupName,
                  description: g.description,
                  inviteUrl: g.inviteUrl,
                })),
                locationGroups: whatsappGroups.locationGroups.map((g) => ({
                  id: g.id,
                  scope: g.scope,
                  state: g.state,
                  city: g.city,
                  groupName: g.groupName,
                  description: g.description,
                  inviteUrl: g.inviteUrl,
                })),
                otherGroups: whatsappGroups.otherGroups.map((g) => ({
                  id: g.id,
                  scope: g.scope,
                  state: g.state,
                  city: g.city,
                  groupName: g.groupName,
                  description: g.description,
                  inviteUrl: g.inviteUrl,
                })),
                hasExactCityMatch: whatsappGroups.hasExactCityMatch,
              }
            : null
        }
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
          Payment Status Unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Please complete registration first to view your payment acknowledgement and WhatsApp Business groups.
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

  const whatsappGroups =
    member.paymentStatus === "PAID"
      ? await getMatchingWhatsAppGroups(member.state, member.city)
      : null;

  const latest = member.paymentAttempts[0] || null;

  return (
    <PaymentStatusClient
      member={{
        id: member.id,
        registrationCode: member.registrationCode,
        fullName: member.fullName,
        businessName: member.businessName,
        businessCategory: member.businessCategory,
        email: member.email,
        phone: member.phone,
        state: member.state,
        city: member.city,
        packageName: member.packageNameSnapshot,
        amountInInr: member.amountInInr,
        paymentStatus: member.paymentStatus,
        paidAt: member.paidAt ? member.paidAt.toISOString() : null,
      }}
      latestAttempt={
        latest
          ? {
              orderRef: latest.orderRef,
              paymentMethod: latest.paymentMethod,
              status: latest.status,
              failureReason: latest.failureReason,
              createdAt: latest.createdAt.toISOString(),
            }
          : null
      }
      whatsappGroups={
        whatsappGroups
          ? {
              panIndia: whatsappGroups.panIndia.map((g) => ({
                id: g.id,
                scope: g.scope,
                state: g.state,
                city: g.city,
                groupName: g.groupName,
                description: g.description,
                inviteUrl: g.inviteUrl,
              })),
              locationGroups: whatsappGroups.locationGroups.map((g) => ({
                id: g.id,
                scope: g.scope,
                state: g.state,
                city: g.city,
                groupName: g.groupName,
                description: g.description,
                inviteUrl: g.inviteUrl,
              })),
              otherGroups: whatsappGroups.otherGroups.map((g) => ({
                id: g.id,
                scope: g.scope,
                state: g.state,
                city: g.city,
                groupName: g.groupName,
                description: g.description,
                inviteUrl: g.inviteUrl,
              })),
              hasExactCityMatch: whatsappGroups.hasExactCityMatch,
            }
          : null
      }
    />
  );
}

export default function PaymentStatusPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading payment status &amp; WhatsApp access...
          </div>
        }
      >
        <PaymentStatusLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
