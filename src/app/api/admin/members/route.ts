import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { buildMemberFilter } from "@/lib/member-filter";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

export async function GET(request: Request) {
  const session = await getAdminSession();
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
