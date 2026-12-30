import { NextResponse } from "next/server";
import { z } from "zod";
import {
  generateSecureToken,
  hashOpaqueToken,
  recordAdminAudit,
  sendAdminEmail,
} from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

const forgotSchema = z.object({
  email: z.string().trim().email(),
});

const GENERIC_MESSAGE =
  "If an active administrator account matches this email, a password reset link has been sent.";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
    }

    await ensureDatabaseSeeded();
    const email = parsed.data.email.toLowerCase();
    const admin = await prisma.adminUser.findUnique({ where: { email } });

    if (admin && admin.isActive) {
      const rawToken = generateSecureToken();
      const tokenHash = hashOpaqueToken(rawToken);
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

      await prisma.$transaction([
        prisma.passwordResetToken.updateMany({
          where: { adminId: admin.id, usedAt: null },
          data: { usedAt: new Date() },
        }),
        prisma.passwordResetToken.create({
          data: {
            adminId: admin.id,
            tokenHash,
            purpose: "RESET",
            expiresAt,
          },
        }),
      ]);

      const origin = new URL(request.url).origin;
      const resetUrl = `${origin}/admin/reset-password?token=${encodeURIComponent(
        rawToken
      )}`;

      await sendAdminEmail({
        to: admin.email,
        subject: "IgniteHub Admin — Password Reset Request",
        html: `<p>Hello ${admin.name},</p><p>Click below to reset your administrator password (expires in 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      });

      await recordAdminAudit({
        adminId: admin.id,
        adminEmail: admin.email,
        action: "PASSWORD_RESET_REQUESTED",
        details: "15-minute reset token issued",
        request,
      });
    }

    return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Unable to process password reset right now" },
      { status: 500 }
    );
  }
}
