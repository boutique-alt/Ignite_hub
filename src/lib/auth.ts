import crypto from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export const ADMIN_COOKIE_NAME = "ignitehub_admin_session";

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.ADMIN_JWT_SECRET ||
    "ignitehub-dev-fallback-secret-do-not-use-in-prod";
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(
  payload: AdminSessionPayload
): Promise<string> {
  return new SignJWT({
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifyAdminToken(
  token: string
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || typeof payload.email !== "string") {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : "Admin",
      role: typeof payload.role === "string" ? payload.role : "MANAGER",
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

/**
 * Verifies both JWT signature and live DB active-admin status so
 * disabled or removed admins are immediately blocked.
 */
export async function getVerifiedActiveAdmin(): Promise<AdminSessionPayload | null> {
  const session = await getAdminSession();
  if (!session) return null;
  if (!isDatabaseConfigured()) return null;

  try {
    const admin = await prisma.adminUser.findUnique({
      where: { id: session.sub },
      select: { id: true, email: true, name: true, role: true, isActive: true },
    });
    if (!admin || !admin.isActive) return null;
    return {
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    };
  } catch {
    return null;
  }
}

export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function hashOpaqueToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function extractClientIp(request?: Request): string | null {
  if (!request) return null;
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || null;
  return request.headers.get("x-real-ip") || null;
}

export async function recordAdminAudit(params: {
  adminId?: string | null;
  adminEmail: string;
  action: string;
  details?: string;
  request?: Request;
}): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    await prisma.adminAuditLog.create({
      data: {
        adminId: params.adminId || null,
        adminEmail: params.adminEmail,
        action: params.action,
        details: params.details || null,
        ipAddress: extractClientIp(params.request),
      },
    });
  } catch {
    // Non-blocking audit logging
  }
}

export async function sendAdminEmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: "RESEND_API_KEY_NOT_CONFIGURED" };
  }

  try {
    const from =
      process.env.EMAIL_FROM?.trim() || "IgniteHub Admin <onboarding@resend.dev>";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });
    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      console.error(
        `[Resend] Failed to send "${params.subject}" to ${params.to}: HTTP ${res.status} ${errorText}`
      );
      return { sent: false, reason: `HTTP_${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error("[Resend] Network error while sending email:", err);
    return { sent: false, reason: "NETWORK_ERROR" };
  }
}
