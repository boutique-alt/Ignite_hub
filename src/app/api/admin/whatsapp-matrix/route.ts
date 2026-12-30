import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedActiveAdmin, recordAdminAudit } from "@/lib/auth";
import { invalidatePublicContentCache } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

const createGroupSchema = z.object({
  scope: z.enum(["PAN_INDIA", "LOCATION", "OTHER"]),
  state: z.string().trim().optional().nullable(),
  city: z.string().trim().optional().nullable(),
  groupName: z.string().trim().min(2),
  description: z.string().trim().optional().nullable(),
  inviteUrl: z.string().trim().url("Enter a valid WhatsApp link URL"),
  maxCapacity: z.coerce.number().int().min(10).max(5000).default(1024),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(10),
});

const updateGroupSchema = createGroupSchema.partial().extend({
  id: z.string().min(1),
});

export async function GET() {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureDatabaseSeeded();
  const groups = await prisma.whatsAppGroup.findMany({
    orderBy: [{ scope: "asc" }, { state: "asc" }, { city: "asc" }, { sortOrder: "asc" }],
  });
  return NextResponse.json({ groups });
}

export async function POST(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createGroupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid group details" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  if (d.scope === "LOCATION" && (!d.state || !d.city)) {
    return NextResponse.json(
      { error: "State and City are required for location-based groups" },
      { status: 400 }
    );
  }

  const created = await prisma.whatsAppGroup.create({
    data: {
      scope: d.scope,
      state: d.scope === "LOCATION" ? d.state || null : null,
      city: d.scope === "LOCATION" ? d.city || null : null,
      groupName: d.groupName,
      description: d.description || null,
      inviteUrl: d.inviteUrl,
      maxCapacity: d.maxCapacity,
      isActive: d.isActive,
      sortOrder: d.sortOrder,
    },
  });

  invalidatePublicContentCache();
  revalidatePath("/");
  revalidatePath("/community");

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "WHATSAPP_GROUP_CREATED",
    details: `Added ${created.groupName} (${created.scope}${
      created.city ? ` - ${created.city}` : ""
    })`,
    request,
  });

  return NextResponse.json({ group: created });
}

export async function PATCH(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = updateGroupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload" },
      { status: 400 }
    );
  }

  const { id, ...fields } = parsed.data;
  const existing = await prisma.whatsAppGroup.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "WhatsApp group not found" }, { status: 404 });
  }

  const nextScope = fields.scope ?? existing.scope;
  const nextState =
    nextScope === "LOCATION" ? fields.state ?? existing.state : null;
  const nextCity =
    nextScope === "LOCATION" ? fields.city ?? existing.city : null;

  if (nextScope === "LOCATION" && (!nextState || !nextCity)) {
    return NextResponse.json(
      { error: "State and City are required for location-based groups" },
      { status: 400 }
    );
  }

  const updated = await prisma.whatsAppGroup.update({
    where: { id },
    data: {
      ...fields,
      scope: nextScope,
      state: nextState,
      city: nextCity,
    },
  });

  invalidatePublicContentCache();
  revalidatePath("/");
  revalidatePath("/community");

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "WHATSAPP_GROUP_UPDATED",
    details: `Updated ${updated.groupName}`,
    request,
  });

  return NextResponse.json({ group: updated });
}

export async function DELETE(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing group ID" }, { status: 400 });
  }

  await prisma.whatsAppGroup.delete({ where: { id } });
  invalidatePublicContentCache();
  revalidatePath("/");
  revalidatePath("/community");

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "WHATSAPP_GROUP_DELETED",
    details: `Deleted WhatsApp group ${id}`,
    request,
  });
  return NextResponse.json({ ok: true });
}
