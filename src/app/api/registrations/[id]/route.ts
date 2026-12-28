import { NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { getMatchingWhatsAppGroups } from "@/lib/content";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database unavailable in preview mode" },
        { status: 404 }
      );
    }

    await ensureDatabaseSeeded();
    const { id } = await context.params;

    const member = await prisma.member.findUnique({
      where: { id },
      include: {
        package: true,
        paymentAttempts: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    });

    if (!member) {
      return NextResponse.json(
        { error: "Registration record not found" },
        { status: 404 }
      );
    }

    const whatsappGroups =
      member.paymentStatus === "PAID"
        ? await getMatchingWhatsAppGroups(member.state, member.city)
        : null;

    return NextResponse.json({
      member: {
        id: member.id,
        registrationCode: member.registrationCode,
        fullName: member.fullName,
        businessName: member.businessName,
        businessCategory: member.businessCategory,
        email: member.email,
        phone: member.phone,
        state: member.state,
        city: member.city,
        packageId: member.packageId,
        packageName: member.packageNameSnapshot,
        amountInInr: member.amountInInr,
        paymentStatus: member.paymentStatus,
        paidAt: member.paidAt,
        createdAt: member.createdAt,
        paymentAttempts: member.paymentAttempts,
      },
      whatsappGroups,
    });
  } catch (error) {
    console.error("Fetch registration error:", error);
    return NextResponse.json(
      { error: "Unable to load registration" },
      { status: 500 }
    );
  }
}
