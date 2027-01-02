import bcrypt from "bcryptjs";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import {
  DEFAULT_COMMUNITY_EVENTS,
  DEFAULT_SITE_CONTENT,
  DEFAULT_WHATSAPP_GROUPS,
} from "@/lib/fallback-data";

export { DEFAULT_SITE_CONTENT };

const globalForSeed = globalThis as unknown as {
  igniteSeedPromise: Promise<void> | undefined;
};

async function runSeed(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  // Fast-path check across core tables in a single parallel batch
  const [adminCount, contentCount, pkgCount, groupCount, eventCount] =
    await Promise.all([
      prisma.adminUser.count(),
      prisma.siteContent.count(),
      prisma.package.count(),
      prisma.whatsAppGroup.count(),
      prisma.communityEvent.count(),
    ]);

  if (
    adminCount > 0 &&
    contentCount >= DEFAULT_SITE_CONTENT.length &&
    pkgCount > 0 &&
    groupCount > 0 &&
    eventCount > 0
  ) {
    return;
  }

  // 1. Seed default Admin account if none exists
  const adminEmail =
    process.env.ADMIN_DEFAULT_EMAIL || "admin@ignitehub.in";
  const adminPassword =
    process.env.ADMIN_DEFAULT_PASSWORD || "Admin@Ignite2026";

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail },
  });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.adminUser.create({
      data: {
        email: adminEmail.toLowerCase(),
        name: "IgniteHub Super Admin",
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });
  } else if (existingAdmin.role === "ADMIN") {
    await prisma.adminUser.update({
      where: { id: existingAdmin.id },
      data: { role: "SUPER_ADMIN", isActive: true },
    });
  }

  // 2. Seed default SiteContent keys (upsert missing keys only so admin edits persist)
  const existingKeys = await prisma.siteContent.findMany({
    select: { key: true },
  });
  const keySet = new Set(existingKeys.map((item) => item.key));

  for (const item of DEFAULT_SITE_CONTENT) {
    if (!keySet.has(item.key)) {
      await prisma.siteContent.create({ data: item });
    }
  }

  // 3. Seed Packages if none exist
  const packageCount = await prisma.package.count();
  let proPackageId = "";

  if (packageCount === 0) {
    const cityPass = await prisma.package.create({
      data: {
        slug: "city-starter",
        name: "City Growth Pass",
        tagline: "Ideal for local founders targeting city-level B2B leads.",
        priceInInr: 999,
        originalPriceInInr: 1999,
        billingLabel: "Annual Membership",
        badgeText: "Starter",
        featuresJson: JSON.stringify([
          "Monthly Business Meetup (1x / Month)",
          "1 Pan-India General Business Network Group",
          "Up to 2 City/State WhatsApp Business Groups",
          "Verified Member Business Profile Badge",
          "Weekly Requirement & Deal Posting Rights",
          "Email & WhatsApp Member Support",
        ]),
        isFeatured: false,
        isActive: true,
        sortOrder: 1,
      },
    });

    const proPass = await prisma.package.create({
      data: {
        slug: "pan-india-pro",
        name: "Pan-India Pro Hub",
        tagline: "Complete national + multi-city WhatsApp group access.",
        priceInInr: 1799,
        originalPriceInInr: 3599,
        billingLabel: "Annual Membership",
        badgeText: "Most Popular",
        featuresJson: JSON.stringify([
          "All Pan-India Industry & Founder WhatsApp Groups",
          "Multiple City & State Groups Based on Your Location",
          "Priority B2B Referral & Lead Matching",
          "Monthly City Meetup (1x) & State Business Meetup (1x / Month)",
          "Direct Supplier & Distributor Discovery",
          "Dedicated Onboarding & Group Allocation Support",
        ]),
        isFeatured: true,
        isActive: true,
        sortOrder: 2,
      },
    });

    await prisma.package.create({
      data: {
        slug: "enterprise-club",
        name: "Enterprise Founder Club",
        tagline: "For scaling brands expanding across multiple Indian states.",
        priceInInr: 2599,
        originalPriceInInr: 4999,
        billingLabel: "Annual Membership",
        badgeText: "Enterprise",
        featuresJson: JSON.stringify([
          "Monthly City & Pan-India Business Meetups (1x / Month)",
          "Everything in Pan-India Pro Hub",
          "Cross-State WhatsApp Group Access (Up to 5 Cities)",
          "Featured Brand Spotlight Across Groups (2x / Month)",
          "1-on-1 Expansion Intro With Regional Chapter Leads",
          "Priority Customer Desk & Dedicated Manager",
        ]),
        isFeatured: false,
        isActive: true,
        sortOrder: 3,
      },
    });

    proPackageId = proPass.id;
    void cityPass;
  } else {
    const firstPkg = await prisma.package.findFirst({
      orderBy: [{ isFeatured: "desc" }, { sortOrder: "asc" }],
    });
    proPackageId = firstPkg?.id || "";
  }

  // 4. Seed WhatsApp Matrix if empty
  if (groupCount === 0) {
    await prisma.whatsAppGroup.createMany({
      data: DEFAULT_WHATSAPP_GROUPS.map((g) => ({
        scope: g.scope,
        state: g.state,
        city: g.city,
        groupName: g.groupName,
        description: g.description,
        inviteUrl: g.inviteUrl,
        maxCapacity: g.maxCapacity,
        joinClicks: g.joinClicks,
        isActive: g.isActive,
        sortOrder: g.sortOrder,
      })),
    });
  }

  // 4b. Seed Community Events if empty
  if (eventCount === 0) {
    await prisma.communityEvent.createMany({
      data: DEFAULT_COMMUNITY_EVENTS.map((ev) => ({
        title: ev.title,
        eventType: ev.eventType,
        eventDateLabel: ev.eventDateLabel,
        locationLabel: ev.locationLabel,
        description: ev.description,
        registrationUrl: ev.registrationUrl,
        isFeatured: ev.isFeatured,
        isActive: ev.isActive,
        sortOrder: ev.sortOrder,
      })),
    });
  }

  // 5. Seed sample Members (Paid + Unpaid/Failed for realistic Admin Dashboard demo)
  const memberCount = await prisma.member.count();
  if (memberCount === 0 && proPackageId) {
    const sampleMembers = [
      {
        registrationCode: "IGN-2026-1001",
        fullName: "Arjun Chatterjee",
        businessName: "Bengal Precision Components",
        businessCategory: "Manufacturing & Industrial",
        email: "arjun@bengalprecision.in",
        phone: "9830011223",
        state: "West Bengal",
        city: "Kolkata",
        packageId: proPackageId,
        packageNameSnapshot: "Pan-India Pro Hub",
        amountInInr: 1799,
        paymentStatus: "PAID",
        paidAt: new Date(Date.now() - 1000 * 60 * 60 * 72),
      },
      {
        registrationCode: "IGN-2026-1002",
        fullName: "Priya Deshmukh",
        businessName: "ScaleCraft Digital Studio",
        businessCategory: "Digital Marketing & Media",
        email: "priya@scalecraft.co.in",
        phone: "9820144556",
        state: "Maharashtra",
        city: "Mumbai",
        packageId: proPackageId,
        packageNameSnapshot: "Pan-India Pro Hub",
        amountInInr: 1799,
        paymentStatus: "PAID",
        paidAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
      },
      {
        registrationCode: "IGN-2026-1003",
        fullName: "Rohan Malhotra",
        businessName: "NCR Logistics Express",
        businessCategory: "Logistics & Supply Chain",
        email: "rohan@ncrlogistics.in",
        phone: "9811223344",
        state: "Delhi NCR",
        city: "New Delhi",
        packageId: proPackageId,
        packageNameSnapshot: "Pan-India Pro Hub",
        amountInInr: 1799,
        paymentStatus: "FAILED",
        paidAt: null,
      },
      {
        registrationCode: "IGN-2026-1004",
        fullName: "Sneha Iyer",
        businessName: "CloudBridge Analytics Pvt Ltd",
        businessCategory: "IT & Software Services",
        email: "sneha@cloudbridge.ai",
        phone: "9900112299",
        state: "Karnataka",
        city: "Bengaluru",
        packageId: proPackageId,
        packageNameSnapshot: "Pan-India Pro Hub",
        amountInInr: 1799,
        paymentStatus: "PAID",
        paidAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
      },
      {
        registrationCode: "IGN-2026-1005",
        fullName: "Karan Patel",
        businessName: "Navrang Exports & Textiles",
        businessCategory: "Import / Export & Trading",
        email: "karan@navrangexports.com",
        phone: "9825099887",
        state: "Gujarat",
        city: "Ahmedabad",
        packageId: proPackageId,
        packageNameSnapshot: "Pan-India Pro Hub",
        amountInInr: 1799,
        paymentStatus: "PENDING",
        paidAt: null,
      },
    ];

    for (const m of sampleMembers) {
      const created = await prisma.member.create({ data: m });
      await prisma.paymentAttempt.create({
        data: {
          memberId: created.id,
          orderRef: `ORD-${created.registrationCode}`,
          gateway: "DEMO_GATEWAY",
          paymentMethod: m.paymentStatus === "PAID" ? "UPI" : "CARD",
          amountInInr: m.amountInInr,
          status:
            m.paymentStatus === "PAID"
              ? "SUCCESS"
              : m.paymentStatus === "FAILED"
              ? "FAILED"
              : "INITIATED",
          failureReason:
            m.paymentStatus === "FAILED"
              ? "Bank 3DS timeout during checkout"
              : null,
        },
      });
    }
  }
}

export async function ensureDatabaseSeeded(): Promise<void> {
  if (!globalForSeed.igniteSeedPromise) {
    globalForSeed.igniteSeedPromise = runSeed().catch((error) => {
      globalForSeed.igniteSeedPromise = undefined;
      throw error;
    });
  }
  return globalForSeed.igniteSeedPromise;
}
