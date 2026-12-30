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
      { fullName: { contains: q, mode: "insensitive" } },
      { businessName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
      { registrationCode: { contains: q, mode: "insensitive" } },
      { city: { contains: q, mode: "insensitive" } },
      { state: { contains: q, mode: "insensitive" } },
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
