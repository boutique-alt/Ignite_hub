import { NextResponse } from "next/server";
import { getVerifiedActiveAdmin, recordAdminAudit } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { escapeCsvCell, formatDateTime } from "@/lib/utils";
import { buildMemberFilter } from "@/lib/member-filter";

export async function GET(request: Request) {
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await ensureDatabaseSeeded();
  const { searchParams } = new URL(request.url);
  const { where, orderBy } = buildMemberFilter(searchParams);

  const members = await prisma.member.findMany({
    where,
    orderBy,
  });

  await recordAdminAudit({
    adminId: session.sub,
    adminEmail: session.email,
    action: "MEMBERS_EXPORTED",
    details: `Exported ${members.length} members CSV`,
    request,
  });

  const headers = [
    "Registration Code",
    "Full Name",
    "Business Name",
    "Category",
    "Email",
    "Phone / WhatsApp",
    "State",
    "City",
    "Package",
    "Amount (INR)",
    "Payment Status",
    "Paid At",
    "Registered At",
  ];

  const rows = members.map((m) => [
    m.registrationCode,
    m.fullName,
    m.businessName,
    m.businessCategory,
    m.email,
    m.phone,
    m.state,
    m.city,
    m.packageNameSnapshot,
    m.amountInInr,
    m.paymentStatus,
    m.paidAt ? formatDateTime(m.paidAt) : "",
    formatDateTime(m.createdAt),
  ]);

  const csvContent =
    "\uFEFF" +
    [headers, ...rows]
      .map((row) => row.map((cell) => escapeCsvCell(cell)).join(","))
      .join("\r\n");

  const dateStamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ignitehub-members-${dateStamp}.csv"`,
    },
  });
}
