import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedActiveAdmin, recordAdminAudit } from "@/lib/auth";
import { invalidatePublicContentCache } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

const eventSchema = z.object({
  title: z.string().trim().min(3, "Event title is required"),
  eventType: z.enum(["WEBINAR", "MEETUP", "WORKSHOP"]).default("WEBINAR"),
  eventDateLabel: z.string().trim().min(2, "Event schedule/date is required"),
  locationLabel: z.string().trim().min(2, "Location or format is required"),
  description: z.string().trim().min(5, "Event description is required"),
  registrationUrl: z.string().trim().optional().nullable(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(10),
});

const updateEventSchema = eventSchema.partial().extend({
  id: z.string().min(1),
});

export async function GET() {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureDatabaseSeeded();
  const events = await prisma.communityEvent.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ events });
}

export async function POST(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid event details" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const created = await prisma.communityEvent.create({
    data: {
      title: d.title,
      eventType: d.eventType,
      eventDateLabel: d.eventDateLabel,
      locationLabel: d.locationLabel,
      description: d.description,
      registrationUrl: d.registrationUrl || "/register",
      isFeatured: d.isFeatured,
      isActive: d.isActive,
      sortOrder: d.sortOrder,
    },
  });

  revalidatePath("/community");
  invalidatePublicContentCache();

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "EVENT_CREATED",
    details: `Created event "${created.title}" (${created.eventType})`,
    request,
  });

  return NextResponse.json({ event: created });
}

export async function PATCH(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = updateEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid event update" },
      { status: 400 }
    );
  }

  const { id, ...fields } = parsed.data;
  const updated = await prisma.communityEvent.update({
    where: { id },
    data: {
      ...fields,
      ...(fields.registrationUrl !== undefined
        ? { registrationUrl: fields.registrationUrl || "/register" }
        : {}),
    },
  });

  revalidatePath("/community");
  invalidatePublicContentCache();

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "EVENT_UPDATED",
    details: `Updated event "${updated.title}"`,
    request,
  });

  return NextResponse.json({ event: updated });
}

export async function DELETE(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing event ID" }, { status: 400 });
  }

  const existing = await prisma.communityEvent.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  await prisma.communityEvent.delete({ where: { id } });
  revalidatePath("/community");
  invalidatePublicContentCache();

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "EVENT_DELETED",
    details: `Deleted event "${existing.title}"`,
    request,
  });

  return NextResponse.json({ ok: true });
}
