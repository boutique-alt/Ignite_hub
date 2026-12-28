import { NextResponse } from "next/server";
import { getActivePackages, getSiteContentMap } from "@/lib/content";

export async function GET() {
  try {
    const [content, packages] = await Promise.all([
      getSiteContentMap(),
      getActivePackages(),
    ]);
    return NextResponse.json({
      popupTitle: content.popup_title,
      popupSubtitle: content.popup_subtitle,
      featuredPackage: packages.find((p) => p.isFeatured) || packages[0] || null,
    });
  } catch {
    return NextResponse.json({
      popupTitle: "Unlock Pan-India & Your City Business Groups Today",
      popupSubtitle:
        "Join verified Indian founders exchanging daily referrals inside our Pan-India & city WhatsApp hubs.",
      featuredPackage: null,
    });
  }
}
