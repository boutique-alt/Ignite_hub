import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const DEFAULT_SITE_CONTENT: Array<{
  key: string;
  section: string;
  label: string;
  value: string;
}> = [
  {
    key: "hero_badge",
    section: "Homepage",
    label: "Hero Top Badge",
    value: "Pan-India B2B & Entrepreneur Network • 28 States Active",
  },
  {
    key: "hero_headline",
    section: "Homepage",
    label: "Hero Headline",
    value: "Connect With Verified Business Owners Across Every City in India",
  },
  {
    key: "hero_subheadline",
    section: "Homepage",
    label: "Hero Subheadline",
    value:
      "Join curated Pan-India and city-specific WhatsApp Business communities. Unlock direct B2B referrals, verified buyer-seller leads, and high-trust founder collaborations right after enrolment.",
  },
  {
    key: "about_headline",
    section: "About",
    label: "About Page Headline",
    value: "Built to Turn Regional Businesses Into a National Growth Network",
  },
  {
    key: "about_story",
    section: "About",
    label: "About Story",
    value:
      "IgniteHub bridges founders, MSMEs, traders, agencies, and service providers across metro and tier-2/3 cities in India. Instead of noisy open directories, our vetted membership connects you directly inside active Pan-India and local city WhatsApp Business hubs.",
  },
  {
    key: "popup_title",
    section: "Lead Popup",
    label: "Recurring Popup Headline",
    value: "Unlock Pan-India & Your City Business Groups Today",
  },
  {
    key: "popup_subtitle",
    section: "Lead Popup",
    label: "Recurring Popup Message",
    value:
      "Over 2,400+ Indian founders already exchange daily referrals & B2B deals inside our verified WhatsApp groups. Leave your details to reserve your city slot.",
  },
  {
    key: "support_notice",
    section: "Support",
    label: "Payment Support Notice",
    value:
      "Instant UPI, Card & NetBanking verification. Stuck during checkout? Your registration stays saved for effortless one-click retry.",
  },
];

let seedPromise: Promise<void> | null = null;

async function runSeed(): Promise<void> {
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
        email: adminEmail,
        name: "IgniteHub Super Admin",
        passwordHash,
        role: "ADMIN",
      },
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
        priceInInr: 1499,
        originalPriceInInr: 2999,
        billingLabel: "Annual Membership",
        badgeText: "Starter",
        featuresJson: JSON.stringify([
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
        priceInInr: 2999,
        originalPriceInInr: 5999,
        billingLabel: "Annual Membership",
        badgeText: "Most Popular",
        featuresJson: JSON.stringify([
          "All Pan-India Industry & Founder WhatsApp Groups",
          "Multiple City & State Groups Based on Your Location",
          "Priority B2B Referral & Lead Matching",
          "Monthly Digital Networking & Pitch Meetups",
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
        priceInInr: 5999,
        originalPriceInInr: 9999,
        billingLabel: "Annual Membership",
        badgeText: "All-Access",
        featuresJson: JSON.stringify([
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
  const groupCount = await prisma.whatsAppGroup.count();
  if (groupCount === 0) {
    await prisma.whatsAppGroup.createMany({
      data: [
        {
          scope: "PAN_INDIA",
          state: null,
          city: null,
          groupName: "IgniteHub Pan-India Founders & B2B Core",
          description:
            "Primary national networking hub for daily business requirements, partnerships, and pan-India trade.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubPanIndiaCoreDemo",
          maxCapacity: 1024,
          joinClicks: 418,
          isActive: true,
          sortOrder: 1,
        },
        {
          scope: "PAN_INDIA",
          state: null,
          city: null,
          groupName: "IgniteHub Pan-India Suppliers, MSME & Trade",
          description:
            "Dedicated B2B procurement, wholesale distribution, manufacturing, and vendor collaboration channel.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubPanIndiaTradeDemo",
          maxCapacity: 1024,
          joinClicks: 312,
          isActive: true,
          sortOrder: 2,
        },
        {
          scope: "PAN_INDIA",
          state: null,
          city: null,
          groupName: "IgniteHub Pan-India Digital, Agencies & Services",
          description:
            "For SaaS founders, marketing agencies, consultants, finance & legal service providers across India.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubPanIndiaServicesDemo",
          maxCapacity: 1024,
          joinClicks: 265,
          isActive: true,
          sortOrder: 3,
        },
        {
          scope: "LOCATION",
          state: "West Bengal",
          city: "Kolkata",
          groupName: "IgniteHub Kolkata Founders & Trade Circle",
          description:
            "Active Kolkata & East India business networking group for local deals and meetups.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubKolkataCircleDemo",
          maxCapacity: 1024,
          joinClicks: 194,
          isActive: true,
          sortOrder: 10,
        },
        {
          scope: "LOCATION",
          state: "West Bengal",
          city: "Kolkata",
          groupName: "IgniteHub West Bengal B2B & MSME Hub",
          description:
            "State-wide West Bengal trade, manufacturing, and regional distributor group.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubWestBengalDemo",
          maxCapacity: 1024,
          joinClicks: 142,
          isActive: true,
          sortOrder: 11,
        },
        {
          scope: "LOCATION",
          state: "Maharashtra",
          city: "Mumbai",
          groupName: "IgniteHub Mumbai & Thane Entrepreneurs",
          description:
            "High-velocity Mumbai metropolitan founder & finance/commerce networking group.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubMumbaiDemo",
          maxCapacity: 1024,
          joinClicks: 287,
          isActive: true,
          sortOrder: 12,
        },
        {
          scope: "LOCATION",
          state: "Maharashtra",
          city: "Pune",
          groupName: "IgniteHub Pune Tech & Manufacturing Club",
          description:
            "Pune B2B network connecting IT agencies, SaaS teams, and industrial suppliers.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubPuneDemo",
          maxCapacity: 1024,
          joinClicks: 163,
          isActive: true,
          sortOrder: 13,
        },
        {
          scope: "LOCATION",
          state: "Delhi NCR",
          city: "New Delhi",
          groupName: "IgniteHub Delhi NCR Business Leaders",
          description:
            "Delhi, Gurugram, and Noida B2B deals, retail distribution, and corporate services.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubDelhiNCRDemo",
          maxCapacity: 1024,
          joinClicks: 251,
          isActive: true,
          sortOrder: 14,
        },
        {
          scope: "LOCATION",
          state: "Karnataka",
          city: "Bengaluru",
          groupName: "IgniteHub Bengaluru Founders & SaaS Circle",
          description:
            "Startups, tech agencies, D2C brands, and B2B partnerships in Bengaluru.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubBengaluruDemo",
          maxCapacity: 1024,
          joinClicks: 229,
          isActive: true,
          sortOrder: 15,
        },
        {
          scope: "LOCATION",
          state: "Gujarat",
          city: "Ahmedabad",
          groupName: "IgniteHub Gujarat Industrial & Export Hub",
          description:
            "Ahmedabad & Surat manufacturing, textiles, pharma, and export business group.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubAhmedabadDemo",
          maxCapacity: 1024,
          joinClicks: 176,
          isActive: true,
          sortOrder: 16,
        },
        {
          scope: "LOCATION",
          state: "Telangana",
          city: "Hyderabad",
          groupName: "IgniteHub Hyderabad Business Exchange",
          description:
            "Hyderabad enterprise, IT services, real estate, and pharma business community.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubHyderabadDemo",
          maxCapacity: 1024,
          joinClicks: 138,
          isActive: true,
          sortOrder: 17,
        },
        {
          scope: "LOCATION",
          state: "Tamil Nadu",
          city: "Chennai",
          groupName: "IgniteHub Chennai & South Trade Network",
          description:
            "Chennai industrial, logistics, SaaS, and commercial business owners.",
          inviteUrl: "https://chat.whatsapp.com/IgniteHubChennaiDemo",
          maxCapacity: 1024,
          joinClicks: 121,
          isActive: true,
          sortOrder: 18,
        },
      ],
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
        amountInInr: 2999,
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
        amountInInr: 2999,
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
        amountInInr: 2999,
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
        amountInInr: 2999,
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
        amountInInr: 2999,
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
  if (!seedPromise) {
    seedPromise = runSeed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}
