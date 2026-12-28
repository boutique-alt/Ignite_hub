import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const clickSchema = z.object({
  groupId: z.string().min(1),
  memberId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = clickSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    if (!isDatabaseConfigured() || parsed.data.memberId === "preview") {
      return NextResponse.json({ ok: true, previewMode: true });
    }

    const member = await prisma.member.findUnique({
      where: { id: parsed.data.memberId },
      select: { paymentStatus: true },
    });

    if (!member || member.paymentStatus !== "PAID") {
      return NextResponse.json({ error: "Membership not active" }, { status: 403 });
    }

    await prisma.whatsAppGroup.update({
      where: { id: parsed.data.groupId },
      data: { joinClicks: { increment: 1 } },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not track click" }, { status: 500 });
  }
}
