import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedActiveAdmin, recordAdminAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

const patchInquirySchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "REVIEWED"]),
});

export async function GET() {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureDatabaseSeeded();

  const [visitors, inquiries] = await Promise.all([
    prisma.visitorSession.findMany({
      orderBy: { updatedAt: "desc" },
      take: 100,
    }),
    prisma.contactInquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  const uncompletedVisitors = visitors.filter((v) => !v.convertedMemberId);
  const popupLeads = visitors.filter(
    (v) => v.leadCaptured && !v.convertedMemberId && v.capturedPhone
  );

  return NextResponse.json({
    visitors,
    inquiries,
    stats: {
      totalVisitors: visitors.length,
      uncompletedVisitors: uncompletedVisitors.length,
      popupLeads: popupLeads.length,
      convertedVisitors: visitors.filter((v) => Boolean(v.convertedMemberId)).length,
    },
  });
}

export async function PATCH(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = patchInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Valid inquiry ID and status are required" },
      { status: 400 }
    );
  }

  const updated = await prisma.contactInquiry.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
  });

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "INQUIRY_UPDATED",
    details: `Marked inquiry from ${updated.name} as ${updated.status}`,
    request,
  });

  return NextResponse.json({ inquiry: updated });
}

export async function DELETE(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const type = searchParams.get("type");

  if (!id || (type !== "inquiry" && type !== "visitor")) {
    return NextResponse.json(
      { error: "Missing valid record type (inquiry/visitor) or ID" },
      { status: 400 }
    );
  }

  if (type === "inquiry") {
    const existing = await prisma.contactInquiry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }
    await prisma.contactInquiry.delete({ where: { id } });
    await recordAdminAudit({
      adminId: session.sub,
      adminEmail: session.email,
      action: "INQUIRY_DELETED",
      details: `Deleted inquiry from ${existing.name}`,
      request,
    });
  } else {
    const existing = await prisma.visitorSession.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Visitor record not found" }, { status: 404 });
    }
    await prisma.visitorSession.delete({ where: { id } });
    await recordAdminAudit({
      adminId: session.sub,
      adminEmail: session.email,
      action: "VISITOR_DELETED",
      details: `Deleted visitor session ${id}`,
      request,
    });
  }

  return NextResponse.json({ ok: true });
}
