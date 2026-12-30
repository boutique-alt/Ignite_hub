import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedActiveAdmin, recordAdminAudit } from "@/lib/auth";
import { buildMemberFilter } from "@/lib/member-filter";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "INCOMPLETE"] as const;

const createMemberSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  businessName: z.string().trim().min(2, "Business name is required"),
  businessCategory: z.string().trim().min(2, "Business category is required"),
  email: z.string().trim().email("Valid email address is required"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid 10+ digit phone number"),
  state: z.string().trim().min(2, "State is required"),
  city: z.string().trim().min(2, "City is required"),
  packageId: z.string().trim().min(1, "Package is required"),
  paymentStatus: z.enum(PAYMENT_STATUSES).default("PENDING"),
});

const updateMemberSchema = createMemberSchema.partial().extend({
  id: z.string().min(1, "Member ID is required"),
});

function generateAdminMemberCode(): string {
  const rand = Math.floor(100000 + Math.random() * 900000);
  const ts = Date.now().toString().slice(-4);
  return `IGN-2026-${ts}${rand.toString().slice(0, 3)}`;
}

export async function GET(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureDatabaseSeeded();
  const { searchParams } = new URL(request.url);
  const { where, orderBy } = buildMemberFilter(searchParams);

  const [members, allForStats] = await Promise.all([
    prisma.member.findMany({
      where,
      orderBy,
      include: {
        paymentAttempts: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    prisma.member.findMany({
      select: {
        paymentStatus: true,
        amountInInr: true,
        state: true,
        city: true,
      },
    }),
  ]);

  const paidCount = allForStats.filter((m) => m.paymentStatus === "PAID").length;
  const unpaidCount = allForStats.length - paidCount;
  const totalRevenue = allForStats
    .filter((m) => m.paymentStatus === "PAID")
    .reduce((sum, m) => sum + m.amountInInr, 0);

  const states = Array.from(new Set(allForStats.map((m) => m.state))).sort();
  const cities = Array.from(new Set(allForStats.map((m) => m.city))).sort();

  return NextResponse.json({
    members,
    stats: {
      total: allForStats.length,
      paidCount,
      unpaidCount,
      totalRevenue,
    },
    facets: {
      states,
      cities,
    },
  });
}

export async function POST(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureDatabaseSeeded();
  const body = await request.json();
  const parsed = createMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid member details" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const selectedPackage = await prisma.package.findUnique({
    where: { id: d.packageId },
  });
  if (!selectedPackage) {
    return NextResponse.json(
      { error: "Selected package does not exist" },
      { status: 404 }
    );
  }

  const isPaid = d.paymentStatus === "PAID";
  const registrationCode = generateAdminMemberCode();

  const created = await prisma.member.create({
    data: {
      registrationCode,
      fullName: d.fullName,
      businessName: d.businessName,
      businessCategory: d.businessCategory,
      email: d.email.toLowerCase(),
      phone: d.phone,
      state: d.state,
      city: d.city,
      packageId: selectedPackage.id,
      packageNameSnapshot: selectedPackage.name,
      amountInInr: selectedPackage.priceInInr,
      paymentStatus: d.paymentStatus,
      paidAt: isPaid ? new Date() : null,
    },
  });

  if (isPaid) {
    await prisma.paymentAttempt.create({
      data: {
        memberId: created.id,
        orderRef: `ADM-${Date.now().toString().slice(-6)}`,
        gateway: "ADMIN_MANUAL",
        paymentMethod: "MANUAL",
        amountInInr: selectedPackage.priceInInr,
        status: "SUCCESS",
      },
    });
  }

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "MEMBER_CREATED",
    details: `Added ${created.fullName} (${created.city}, ${created.paymentStatus})`,
    request,
  });

  return NextResponse.json({ member: created }, { status: 201 });
}

export async function PATCH(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = updateMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload" },
      { status: 400 }
    );
  }

  const { id, packageId, email, paymentStatus, ...fields } = parsed.data;
  const existing = await prisma.member.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  let packageFields: {
    packageId?: string;
    packageNameSnapshot?: string;
    amountInInr?: number;
  } = {};

  if (packageId && packageId !== existing.packageId) {
    const pkg = await prisma.package.findUnique({ where: { id: packageId } });
    if (!pkg) {
      return NextResponse.json(
        { error: "Selected package not found" },
        { status: 404 }
      );
    }
    packageFields = {
      packageId: pkg.id,
      packageNameSnapshot: pkg.name,
      amountInInr: pkg.priceInInr,
    };
  }

  const statusFields =
    paymentStatus !== undefined
      ? {
          paymentStatus,
          paidAt:
            paymentStatus === "PAID"
              ? existing.paidAt || new Date()
              : null,
        }
      : {};

  const updated = await prisma.member.update({
    where: { id },
    data: {
      ...fields,
      ...(email ? { email: email.toLowerCase() } : {}),
      ...packageFields,
      ...statusFields,
    },
  });

  if (paymentStatus === "PAID" && existing.paymentStatus !== "PAID") {
    await prisma.paymentAttempt.create({
      data: {
        memberId: updated.id,
        orderRef: `ADM-${Date.now().toString().slice(-6)}`,
        gateway: "ADMIN_MANUAL",
        paymentMethod: "MANUAL",
        amountInInr: updated.amountInInr,
        status: "SUCCESS",
      },
    });
  }

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action:
      paymentStatus === "PAID" && existing.paymentStatus !== "PAID"
        ? "MEMBER_MARKED_PAID"
        : "MEMBER_UPDATED",
    details: `Updated ${updated.fullName} (${updated.registrationCode}, status=${updated.paymentStatus})`,
    request,
  });

  return NextResponse.json({ member: updated });
}

export async function DELETE(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing member ID" }, { status: 400 });
  }

  const existing = await prisma.member.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.visitorSession.updateMany({
      where: { convertedMemberId: id },
      data: { convertedMemberId: null },
    }),
    prisma.member.delete({ where: { id } }),
  ]);

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "MEMBER_DELETED",
    details: `Deleted ${existing.fullName} (${existing.registrationCode})`,
    request,
  });

  return NextResponse.json({ ok: true });
}
