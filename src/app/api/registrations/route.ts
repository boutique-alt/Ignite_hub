import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { DEFAULT_PACKAGES } from "@/lib/fallback-data";
import { encodePreviewToken } from "@/lib/preview-token";

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  businessName: z.string().trim().min(2, "Business name is required"),
  businessCategory: z.string().trim().min(2, "Business category is required"),
  email: z.string().trim().email("Valid email address is required"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid 10+ digit phone/WhatsApp number"),
  state: z.string().trim().min(2, "State is required"),
  city: z.string().trim().min(2, "City is required"),
  packageId: z.string().trim().min(1, "Please select a package"),
  visitorId: z.string().trim().optional(),
  utmSource: z.string().trim().optional(),
});

function generateCode(prefix: string): string {
  const rand = Math.floor(100000 + Math.random() * 900000);
  const ts = Date.now().toString().slice(-4);
  return `${prefix}-${ts}${rand.toString().slice(0, 3)}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid registration details",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const registrationCode = generateCode("IGN-2026");
    const orderRef = generateCode("ORD");

    if (!isDatabaseConfigured()) {
      const selectedPkg =
        DEFAULT_PACKAGES.find((p) => p.id === data.packageId) || DEFAULT_PACKAGES[1];

      const previewToken = encodePreviewToken({
        id: "preview",
        registrationCode,
        fullName: data.fullName,
        businessName: data.businessName,
        businessCategory: data.businessCategory,
        email: data.email.toLowerCase(),
        phone: data.phone,
        state: data.state,
        city: data.city,
        packageId: selectedPkg.id,
        packageName: selectedPkg.name,
        amountInInr: selectedPkg.priceInInr,
        paymentStatus: "PENDING",
        orderRef,
      });

      return NextResponse.json({
        memberId: "preview",
        previewToken,
        registrationCode,
        orderRef,
        amountInInr: selectedPkg.priceInInr,
        packageName: selectedPkg.name,
      });
    }

    await ensureDatabaseSeeded();
    const selectedPackage = await prisma.package.findUnique({
      where: { id: data.packageId },
    });

    if (!selectedPackage || !selectedPackage.isActive) {
      return NextResponse.json(
        { error: "Selected package is unavailable. Please refresh and choose again." },
        { status: 404 }
      );
    }

    const member = await prisma.member.create({
      data: {
        registrationCode,
        fullName: data.fullName,
        businessName: data.businessName,
        businessCategory: data.businessCategory,
        email: data.email.toLowerCase(),
        phone: data.phone,
        state: data.state,
        city: data.city,
        packageId: selectedPackage.id,
        packageNameSnapshot: selectedPackage.name,
        amountInInr: selectedPackage.priceInInr,
        paymentStatus: "PENDING",
        visitorId: data.visitorId || null,
        utmSource: data.utmSource || null,
      },
    });

    await prisma.paymentAttempt.create({
      data: {
        memberId: member.id,
        orderRef,
        gateway: "DEMO_GATEWAY",
        amountInInr: selectedPackage.priceInInr,
        status: "INITIATED",
      },
    });

    if (data.visitorId) {
      await prisma.visitorSession
        .updateMany({
          where: { id: data.visitorId },
          data: {
            convertedMemberId: member.id,
            leadCaptured: true,
            capturedName: data.fullName,
            capturedPhone: data.phone,
            capturedCity: data.city,
          },
        })
        .catch(() => {});
    }

    return NextResponse.json({
      memberId: member.id,
      registrationCode: member.registrationCode,
      orderRef,
      amountInInr: member.amountInInr,
      packageName: member.packageNameSnapshot,
    });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Could not save registration. Please try again." },
      { status: 500 }
    );
  }
}
