import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";

const updateContentSchema = z.object({
  items: z.array(
    z.object({
      key: z.string().min(1),
      value: z.string().trim().min(1),
    })
  ),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureDatabaseSeeded();
  const items = await prisma.siteContent.findMany({
    orderBy: [{ section: "asc" }, { key: "asc" }],
  });
  return NextResponse.json({ items });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = updateContentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid content payload" },
      { status: 400 }
    );
  }

  await prisma.$transaction(
    parsed.data.items.map((item) =>
      prisma.siteContent.update({
        where: { key: item.key },
        data: { value: item.value },
      })
    )
  );

  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/benefits");
  revalidatePath("/package-details");

  return NextResponse.json({ ok: true });
}
