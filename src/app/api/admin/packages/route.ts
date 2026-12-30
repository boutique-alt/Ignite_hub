import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedActiveAdmin, recordAdminAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { invalidatePublicContentCache, parseFeatures } from "@/lib/content";

const packageSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2),
  tagline: z.string().trim().min(2),
  priceInInr: z.coerce.number().int().min(1),
  originalPriceInInr: z.coerce.number().int().nullable().optional(),
  billingLabel: z.string().trim().min(2),
  badgeText: z.string().trim().nullable().optional(),
  features: z.array(z.string().trim().min(1)).min(1),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(1),
});

export async function GET() {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureDatabaseSeeded();
  const packages = await prisma.package.findMany({
    orderBy: [{ sortOrder: "asc" }, { priceInInr: "asc" }],
  });

  return NextResponse.json({
    packages: packages.map((p) => ({
      ...p,
      features: parseFeatures(p.featuresJson),
    })),
  });
}

export async function POST(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = packageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid package data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const slug = `${d.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

  const created = await prisma.package.create({
    data: {
      slug,
      name: d.name,
      tagline: d.tagline,
      priceInInr: d.priceInInr,
      originalPriceInInr: d.originalPriceInInr || null,
      billingLabel: d.billingLabel,
      badgeText: d.badgeText || null,
      featuresJson: JSON.stringify(d.features),
      isFeatured: d.isFeatured,
      isActive: d.isActive,
      sortOrder: d.sortOrder,
    },
  });

  revalidatePath("/");
  revalidatePath("/package-details");
  revalidatePath("/register");
  invalidatePublicContentCache();

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "PACKAGE_CREATED",
    details: `Created package ${created.name} (INR ${created.priceInInr})`,
    request,
  });

  return NextResponse.json({
    package: { ...created, features: parseFeatures(created.featuresJson) },
  });
}

export async function PATCH(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = packageSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "Package ID and valid fields are required" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const updated = await prisma.package.update({
    where: { id: d.id },
    data: {
      name: d.name,
      tagline: d.tagline,
      priceInInr: d.priceInInr,
      originalPriceInInr: d.originalPriceInInr || null,
      billingLabel: d.billingLabel,
      badgeText: d.badgeText || null,
      featuresJson: JSON.stringify(d.features),
      isFeatured: d.isFeatured,
      isActive: d.isActive,
      sortOrder: d.sortOrder,
    },
  });

  revalidatePath("/");
  revalidatePath("/package-details");
  revalidatePath("/register");
  invalidatePublicContentCache();

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "PACKAGE_UPDATED",
    details: `Updated package ${updated.name} (INR ${updated.priceInInr})`,
    request,
  });

  return NextResponse.json({
    package: { ...updated, features: parseFeatures(updated.featuresJson) },
  });
}

export async function DELETE(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing package ID" }, { status: 400 });
  }

  const existing = await prisma.package.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Package not found" }, { status: 404 });
  }

  const enrolledCount = await prisma.member.count({
    where: { packageId: id },
  });
  if (enrolledCount > 0) {
    return NextResponse.json(
      {
        error: `Cannot delete "${existing.name}" because ${enrolledCount} member(s) are enrolled in it. Uncheck Active to hide it instead.`,
      },
      { status: 409 }
    );
  }

  await prisma.package.delete({ where: { id } });

  revalidatePath("/");
  revalidatePath("/package-details");
  revalidatePath("/register");
  invalidatePublicContentCache();

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "PACKAGE_DELETED",
    details: `Deleted package ${existing.name}`,
    request,
  });

  return NextResponse.json({ ok: true });
}
