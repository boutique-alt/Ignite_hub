import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hashOpaqueToken, recordAdminAudit } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const resetSchema = z.object({
  token: z.string().min(20, "Invalid reset token"),
  newPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Za-z]/, "Password must include at least one letter")
    .regex(/[0-9]/, "Password must include at least one number"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = resetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid password input" },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const tokenHash = hashOpaqueToken(parsed.data.token);
    const tokenRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { admin: true },
    });

    if (
      !tokenRecord ||
      tokenRecord.usedAt !== null ||
      tokenRecord.expiresAt < new Date() ||
      !tokenRecord.admin.isActive
    ) {
      return NextResponse.json(
        { error: "This reset or invite link has expired or already been used." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);

    await prisma.$transaction([
      prisma.adminUser.update({
        where: { id: tokenRecord.adminId },
        data: {
          passwordHash,
          failedAttempts: 0,
          lockedUntil: null,
        },
      }),
      prisma.passwordResetToken.update({
        where: { id: tokenRecord.id },
        data: { usedAt: new Date() },
      }),
    ]);

    await recordAdminAudit({
      adminId: tokenRecord.admin.id,
      adminEmail: tokenRecord.admin.email,
      action:
        tokenRecord.purpose === "INVITE"
          ? "ADMIN_INVITE_ACCEPTED"
          : "PASSWORD_RESET_COMPLETED",
      details: "Password updated via verified token",
      request,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { error: "Could not reset password. Please try again." },
      { status: 500 }
    );
  }
}
