import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  recordAdminAudit,
  signAdminToken,
} from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter valid email and password" },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    await ensureDatabaseSeeded();
    const normalizedEmail = parsed.data.email.toLowerCase();

    const admin = await prisma.adminUser.findUnique({
      where: { email: normalizedEmail },
    });

    if (!admin) {
      await recordAdminAudit({
        adminEmail: normalizedEmail,
        action: "LOGIN_FAILED",
        details: "Unknown email",
        request,
      });
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (!admin.isActive) {
      await recordAdminAudit({
        adminId: admin.id,
        adminEmail: admin.email,
        action: "LOGIN_BLOCKED_DISABLED",
        details: "Disabled admin attempted login",
        request,
      });
      return NextResponse.json(
        { error: "This administrator account has been disabled." },
        { status: 403 }
      );
    }

    if (admin.lockedUntil && admin.lockedUntil > new Date()) {
      const minutesLeft = Math.ceil(
        (admin.lockedUntil.getTime() - Date.now()) / 60000
      );
      return NextResponse.json(
        {
          error: `Too many failed attempts. Account locked for ${minutesLeft} minute(s).`,
        },
        { status: 429 }
      );
    }

    const validPassword = await bcrypt.compare(
      parsed.data.password,
      admin.passwordHash
    );

    if (!validPassword) {
      const nextAttempts = admin.failedAttempts + 1;
      const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
      const lockedUntil = shouldLock
        ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000)
        : null;

      await prisma.adminUser.update({
        where: { id: admin.id },
        data: {
          failedAttempts: nextAttempts,
          lockedUntil,
        },
      });

      await recordAdminAudit({
        adminId: admin.id,
        adminEmail: admin.email,
        action: shouldLock ? "LOGIN_LOCKED" : "LOGIN_FAILED",
        details: `Failed attempt ${nextAttempts}/${MAX_FAILED_ATTEMPTS}`,
        request,
      });

      return NextResponse.json(
        {
          error: shouldLock
            ? `Too many failed attempts. Account locked for ${LOCKOUT_MINUTES} minutes.`
            : "Invalid email or password",
        },
        { status: shouldLock ? 429 : 401 }
      );
    }

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: {
        failedAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    });

    await recordAdminAudit({
      adminId: admin.id,
      adminEmail: admin.email,
      action: "LOGIN_SUCCESS",
      details: `Signed in (${admin.role})`,
      request,
    });

    const token = await signAdminToken({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    const response = NextResponse.json({
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now" },
      { status: 500 }
    );
  }
}
