import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { decodePreviewToken, encodePreviewToken } from "@/lib/preview-token";

const processSchema = z.object({
  memberId: z.string().min(1),
  paymentMethod: z.enum(["UPI", "CARD", "NETBANKING", "WALLET"]),
  outcome: z.enum(["SUCCESS", "FAILED", "CANCELLED"]),
  failureReason: z.string().optional(),
  previewToken: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = processSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment request payload" },
        { status: 400 }
      );
    }

    const { memberId, paymentMethod, outcome, failureReason, previewToken } =
      parsed.data;

    const orderRef = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const memberPaymentStatus =
      outcome === "SUCCESS"
        ? "PAID"
        : outcome === "CANCELLED"
        ? "INCOMPLETE"
        : "FAILED";

    const defaultReason =
      outcome === "FAILED"
        ? "Gateway authorization failed or bank timed out"
        : outcome === "CANCELLED"
        ? "Payment was left incomplete before completion"
        : null;

    if (!isDatabaseConfigured() || previewToken) {
      const existingPreview = decodePreviewToken(previewToken);
      if (!existingPreview) {
        return NextResponse.json(
          { error: "Preview registration session expired. Please register again." },
          { status: 400 }
        );
      }

      const nextToken = encodePreviewToken({
        ...existingPreview,
        paymentStatus: memberPaymentStatus,
        orderRef,
        paymentMethod,
        failureReason: outcome === "SUCCESS" ? null : failureReason || defaultReason,
        paidAt: outcome === "SUCCESS" ? new Date().toISOString() : null,
      });

      return NextResponse.json({
        memberId: "preview",
        orderRef,
        paymentStatus: memberPaymentStatus,
        redirectUrl: `/payment/status?preview=${encodeURIComponent(nextToken)}`,
      });
    }

    await ensureDatabaseSeeded();
    const member = await prisma.member.findUnique({ where: { id: memberId } });

    if (!member) {
      return NextResponse.json(
        { error: "Member registration not found" },
        { status: 404 }
      );
    }

    const attemptStatus =
      outcome === "SUCCESS"
        ? "SUCCESS"
        : outcome === "CANCELLED"
        ? "CANCELLED"
        : "FAILED";

    await prisma.$transaction([
      prisma.paymentAttempt.create({
        data: {
          memberId: member.id,
          orderRef,
          gateway: process.env.PAYMENT_GATEWAY_MODE || "DEMO_GATEWAY",
          paymentMethod,
          amountInInr: member.amountInInr,
          status: attemptStatus,
          failureReason: outcome === "SUCCESS" ? null : failureReason || defaultReason,
        },
      }),
      prisma.member.update({
        where: { id: member.id },
        data: {
          paymentStatus: memberPaymentStatus,
          paidAt: outcome === "SUCCESS" ? new Date() : null,
        },
      }),
    ]);

    return NextResponse.json({
      memberId: member.id,
      orderRef,
      paymentStatus: memberPaymentStatus,
      redirectUrl: `/payment/status?memberId=${encodeURIComponent(member.id)}`,
    });
  } catch (error) {
    console.error("Payment processing error:", error);
    return NextResponse.json(
      { error: "Payment processing failed unexpectedly" },
      { status: 500 }
    );
  }
}
