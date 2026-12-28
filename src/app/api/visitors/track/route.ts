import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

const trackSchema = z.object({
  visitorId: z.string().min(6),
  page: z.string().min(1),
  action: z.enum(["pageview", "popup_shown", "popup_dismissed", "lead_capture"]),
  capturedName: z.string().trim().optional(),
  capturedPhone: z.string().trim().optional(),
  capturedCity: z.string().trim().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = trackSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid visitor payload" }, { status: 400 });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json({
        visitorId: parsed.data.visitorId,
        isConverted: false,
        leadCaptured: parsed.data.action === "lead_capture",
        popupShownCount: 0,
        previewMode: true,
      });
    }

    await ensureDatabaseSeeded();

    const { visitorId, page, action, capturedName, capturedPhone, capturedCity } =
      parsed.data;

    const userAgent = request.headers.get("user-agent") || undefined;

    const upsertSession = async () => {
      const existing = await prisma.visitorSession.findUnique({
        where: { id: visitorId },
      });

      if (!existing) {
        return prisma.visitorSession.create({
          data: {
            id: visitorId,
            firstPage: page,
            lastPage: page,
            pagesVisitedJson: JSON.stringify([page]),
            visitCount: 1,
            popupShownCount: action === "popup_shown" ? 1 : 0,
            popupDismissedAt: action === "popup_dismissed" ? new Date() : null,
            leadCaptured: action === "lead_capture",
            capturedName: capturedName || null,
            capturedPhone: capturedPhone || null,
            capturedCity: capturedCity || null,
            userAgent,
          },
        });
      }

      let pages: string[] = [];
      try {
        const arr = JSON.parse(existing.pagesVisitedJson);
        if (Array.isArray(arr)) pages = arr;
      } catch {
        pages = [];
      }
      if (!pages.includes(page)) {
        pages = [...pages.slice(-14), page];
      }

      return prisma.visitorSession.update({
        where: { id: visitorId },
        data: {
          lastPage: page,
          pagesVisitedJson: JSON.stringify(pages),
          visitCount:
            action === "pageview" ? existing.visitCount + 1 : existing.visitCount,
          popupShownCount:
            action === "popup_shown"
              ? existing.popupShownCount + 1
              : existing.popupShownCount,
          popupDismissedAt:
            action === "popup_dismissed" ? new Date() : existing.popupDismissedAt,
          leadCaptured:
            action === "lead_capture" ? true : existing.leadCaptured,
          capturedName: capturedName ?? existing.capturedName,
          capturedPhone: capturedPhone ?? existing.capturedPhone,
          capturedCity: capturedCity ?? existing.capturedCity,
        },
      });
    };

    let session;
    try {
      session = await upsertSession();
    } catch (err: unknown) {
      // Handle concurrent React Strict Mode requests racing on first insert (P2002)
      const isUniqueViolation =
        typeof err === "object" &&
        err !== null &&
        "code" in err &&
        (err as { code?: string }).code === "P2002";
      if (!isUniqueViolation) throw err;
      session = await upsertSession();
    }

    let isConverted = Boolean(session.convertedMemberId);
    if (session.convertedMemberId) {
      const member = await prisma.member.findUnique({
        where: { id: session.convertedMemberId },
        select: { paymentStatus: true },
      });
      isConverted = member?.paymentStatus === "PAID";
    }

    return NextResponse.json({
      visitorId: session.id,
      isConverted,
      leadCaptured: session.leadCaptured,
      popupShownCount: session.popupShownCount,
    });
  } catch (error) {
    console.error("Visitor track error:", error);
    return NextResponse.json({ error: "Tracking error" }, { status: 500 });
  }
}
