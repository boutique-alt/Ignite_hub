import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

const createGroupSchema = z.object({
  scope: z.enum(["PAN_INDIA", "LOCATION"]),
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
  const session = await getAdminSession();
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
  const session = await getAdminSession();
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
      state: d.scope === "PAN_INDIA" ? null : d.state || null,
      city: d.scope === "PAN_INDIA" ? null : d.city || null,
      groupName: d.groupName,
      description: d.description || null,
      inviteUrl: d.inviteUrl,
      maxCapacity: d.maxCapacity,
      isActive: d.isActive,
      sortOrder: d.sortOrder,
    },
  });

  return NextResponse.json({ group: created });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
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
  const updated = await prisma.whatsAppGroup.update({
    where: { id },
    data: {
      ...fields,
      state: fields.scope === "PAN_INDIA" ? null : fields.state,
      city: fields.scope === "PAN_INDIA" ? null : fields.city,
    },
  });

  return NextResponse.json({ group: updated });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing group ID" }, { status: 400 });
  }

  await prisma.whatsAppGroup.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
