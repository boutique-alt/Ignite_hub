import { NextResponse } from "next/server";
import { getVerifiedActiveAdmin, recordAdminAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { escapeCsvCell, formatDateTime } from "@/lib/utils";

export async function GET(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureDatabaseSeeded();
  const { searchParams } = new URL(request.url);
  const onlyLeads = searchParams.get("onlyLeads") === "true";

  const visitors = await prisma.visitorSession.findMany({
    where: onlyLeads ? { leadCaptured: true } : undefined,
    orderBy: { updatedAt: "desc" },
    take: 1000,
  });

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "VISITOR_LEADS_EXPORTED",
    details: `Exported ${visitors.length} visitor record(s)`,
    request,
  });

  const headers = [
    "Session ID",
    "Captured Name",
    "Captured Phone",
    "Captured City",
    "Lead Captured",
    "Converted Member ID",
    "First Page",
    "Last Page",
    "Visit Count",
    "Popup Count",
    "Last Active",
  ];

  const rows = visitors.map((v) =>
    [
      v.id,
      v.capturedName || "",
      v.capturedPhone || "",
      v.capturedCity || "",
      v.leadCaptured ? "YES" : "NO",
      v.convertedMemberId || "",
      v.firstPage,
      v.lastPage,
      v.visitCount,
      v.popupShownCount,
      formatDateTime(v.updatedAt),
    ]
      .map((cell) => escapeCsvCell(cell))
      .join(",")
  );

  const csvContent = [headers.join(","), ...rows].join("\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ignitehub-visitor-leads-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
