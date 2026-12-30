import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  generateSecureToken,
  getVerifiedActiveAdmin,
  hashOpaqueToken,
  recordAdminAudit,
  sendAdminEmail,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createAdminSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Valid email is required"),
  role: z.enum(["SUPER_ADMIN", "MANAGER"]).default("MANAGER"),
});

const patchAdminSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean().optional(),
  role: z.enum(["SUPER_ADMIN", "MANAGER"]).optional(),
  unlock: z.boolean().optional(),
  issueResetLink: z.boolean().optional(),
});

export async function GET() {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins can view team and security settings" },
      { status: 403 }
    );
  }

  const [admins, auditLogs] = await Promise.all([
    prisma.adminUser.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        failedAttempts: true,
        lockedUntil: true,
        lastLoginAt: true,
        createdAt: true,
      },
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  return NextResponse.json({
    currentAdminId: session.sub,
    currentRole: session.role,
    admins,
    auditLogs,
  });
}

export async function POST(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins can add team members" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = createAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid admin details" },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An administrator with this email already exists" },
      { status: 409 }
    );
  }

  // Random unusable temporary password until invited admin sets their own via token link
  const randomPassword = generateSecureToken();
  const passwordHash = await bcrypt.hash(randomPassword, 10);

  const created = await prisma.adminUser.create({
    data: {
      name: parsed.data.name,
      email,
      passwordHash,
      role: parsed.data.role,
      isActive: true,
    },
  });

  const rawToken = generateSecureToken();
  const tokenHash = hashOpaqueToken(rawToken);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      adminId: created.id,
      tokenHash,
      purpose: "INVITE",
      expiresAt,
    },
  });

  const origin = new URL(request.url).origin;
  const inviteUrl = `${origin}/admin/reset-password?token=${encodeURIComponent(
    rawToken
  )}`;

  const emailResult = await sendAdminEmail({
    to: created.email,
    subject: "IgniteHub Admin — Activate Your Team Access",
    html: `<p>Hello ${created.name},</p><p>You have been invited as an administrator (${created.role}). Set your password within 24 hours:</p><p><a href="${inviteUrl}">${inviteUrl}</a></p>`,
  });

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "ADMIN_INVITED",
    details: `Invited ${created.email} as ${created.role}`,
    request,
  });

  return NextResponse.json({
    admin: {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
      isActive: created.isActive,
    },
    inviteUrl,
    emailSent: emailResult.sent,
  });
}

export async function PATCH(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins can update team members" },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = patchAdminSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { id, isActive, role, unlock, issueResetLink } = parsed.data;
  if (id === session.sub && isActive === false) {
    return NextResponse.json(
      { error: "You cannot disable your own active Super Admin account" },
      { status: 400 }
    );
  }

  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "Admin user not found" }, { status: 404 });
  }

  let resetUrl: string | undefined;
  if (issueResetLink) {
    const rawToken = generateSecureToken();
    await prisma.passwordResetToken.create({
      data: {
        adminId: target.id,
        tokenHash: hashOpaqueToken(rawToken),
        purpose: "RESET",
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    const origin = new URL(request.url).origin;
    resetUrl = `${origin}/admin/reset-password?token=${encodeURIComponent(
      rawToken
    )}`;
  }

  const updated = await prisma.adminUser.update({
    where: { id },
    data: {
      ...(typeof isActive === "boolean" ? { isActive } : {}),
      ...(role ? { role } : {}),
      ...(unlock ? { failedAttempts: 0, lockedUntil: null } : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      failedAttempts: true,
      lockedUntil: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: issueResetLink ? "ADMIN_RESET_LINK_ISSUED" : "ADMIN_UPDATED",
    details: `Updated ${target.email} (active=${updated.isActive}, role=${updated.role})`,
    request,
  });

  return NextResponse.json({ admin: updated, resetUrl });
}
