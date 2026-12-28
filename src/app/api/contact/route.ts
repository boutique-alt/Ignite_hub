import { NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().min(10, "Valid phone number is required"),
  city: z.string().trim().optional(),
  message: z.string().trim().min(5, "Please write a brief message"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact fields" },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json({ id: "preview-inquiry", success: true, previewMode: true });
    }

    await ensureDatabaseSeeded();

    const created = await prisma.contactInquiry.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        city: parsed.data.city || null,
        message: parsed.data.message,
      },
    });

    return NextResponse.json({ id: created.id, success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Unable to send inquiry right now" },
      { status: 500 }
    );
  }
}
