import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

export async function GET() {
  const session = await getAdminSession();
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
