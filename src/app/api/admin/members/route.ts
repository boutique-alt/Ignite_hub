import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

export function buildMemberFilter(searchParams: URLSearchParams) {
  const status = searchParams.get("status") || "ALL";
  const state = searchParams.get("state") || "";
  const city = searchParams.get("city") || "";
  const q = searchParams.get("q")?.trim() || "";

  const where: Record<string, unknown> = {};

  if (status === "PAID") {
    where.paymentStatus = "PAID";
  } else if (status === "UNPAID") {
    where.paymentStatus = { in: ["PENDING", "FAILED", "INCOMPLETE"] };
  } else if (["PENDING", "FAILED", "INCOMPLETE"].includes(status)) {
    where.paymentStatus = status;
  }

  if (state && state !== "ALL") {
    where.state = state;
  }
  if (city && city !== "ALL") {
    where.city = city;
  }
  if (q) {
    where.OR = [
      { fullName: { contains: q } },
      { businessName: { contains: q } },
      { email: { contains: q } },
      { phone: { contains: q } },
      { registrationCode: { contains: q } },
      { city: { contains: q } },
      { state: { contains: q } },
    ];
  }

  const sortBy = searchParams.get("sortBy") || "createdAt";
  const sortDir = searchParams.get("sortDir") === "asc" ? "asc" : "desc";

  let orderBy: Array<Record<string, "asc" | "desc">>;
  if (sortBy === "state") {
    orderBy = [{ state: sortDir }, { city: sortDir }, { createdAt: "desc" }];
  } else if (sortBy === "city") {
    orderBy = [{ city: sortDir }, { state: sortDir }, { createdAt: "desc" }];
  } else if (sortBy === "amountInInr") {
    orderBy = [{ amountInInr: sortDir }];
  } else if (sortBy === "paymentStatus") {
    orderBy = [{ paymentStatus: sortDir }, { createdAt: "desc" }];
  } else {
    orderBy = [{ createdAt: sortDir }];
  }

  return { where, orderBy };
}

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
