export interface FallbackPackage {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  priceInInr: number;
  originalPriceInInr: number | null;
  billingLabel: string;
  badgeText: string | null;
  features: string[];
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface FallbackWhatsAppGroup {
  id: string;
  scope: string;
  state: string | null;
  city: string | null;
  groupName: string;
  description: string | null;
  inviteUrl: string;
  maxCapacity: number;
  joinClicks: number;
  isActive: boolean;
  sortOrder: number;
}

export interface FallbackCommunityEvent {
  id: string;
  title: string;
  eventType: string;
  eventDateLabel: string;
  locationLabel: string;
  description: string;
  registrationUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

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
    value:
      "Built to Turn Regional Businesses Into a Thriving National Growth Network",
  },
  {
    key: "about_story",
    section: "About",
    label: "About Story",
    value:
      "We empower founders, MSMEs, traders, agencies, and service providers across India with accessible networking resources, curated Pan-India, City, and specialized WhatsApp Business hubs, plus regular webinars and business meetups to connect, collaborate, and scale faster.",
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

export const DEFAULT_PACKAGES: FallbackPackage[] = [
  {
    id: "pkg_city_starter",
    slug: "city-starter",
    name: "City Growth Pass",
    tagline: "Ideal for local founders targeting city-level B2B leads.",
    priceInInr: 999,
    originalPriceInInr: 1999,
    billingLabel: "Annual Membership",
    badgeText: "Starter",
    features: [
      "Monthly Business Meetup (1x / Month)",
      "1 Pan-India General Business Network Group",
      "Up to 2 City/State WhatsApp Business Groups",
      "Verified Member Business Profile Badge",
      "Weekly Requirement & Deal Posting Rights",
      "Email & WhatsApp Member Support",
    ],
    isFeatured: false,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "pkg_pan_india_pro",
    slug: "pan-india-pro",
    name: "Pan-India Pro Hub",
    tagline: "Complete national + multi-city WhatsApp group access.",
    priceInInr: 1799,
    originalPriceInInr: 3599,
    billingLabel: "Annual Membership",
    badgeText: "Most Popular",
    features: [
      "All Pan-India Industry & Founder WhatsApp Groups",
      "Multiple City & State Groups Based on Your Location",
      "Priority B2B Referral & Lead Matching",
      "Monthly City Meetup (1x) & State Business Meetup (1x / Month)",
      "Direct Supplier & Distributor Discovery",
      "Dedicated Onboarding & Group Allocation Support",
    ],
    isFeatured: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "pkg_enterprise_club",
    slug: "enterprise-club",
    name: "Enterprise Founder Club",
    tagline: "For scaling brands expanding across multiple Indian states.",
    priceInInr: 2599,
    originalPriceInInr: 4999,
    billingLabel: "Annual Membership",
    badgeText: "Enterprise",
    features: [
      "Monthly City & Pan-India Business Meetups (1x / Month)",
      "Everything in Pan-India Pro Hub",
      "Cross-State WhatsApp Group Access (Up to 5 Cities)",
      "Featured Brand Spotlight Across Groups (2x / Month)",
      "1-on-1 Expansion Intro With Regional Chapter Leads",
      "Priority Customer Desk & Dedicated Manager",
    ],
    isFeatured: false,
    isActive: true,
    sortOrder: 3,
  },
];

export const DEFAULT_WHATSAPP_GROUPS: FallbackWhatsAppGroup[] = [
  {
    id: "wa_pan_core",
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
    id: "wa_pan_trade",
    scope: "PAN_INDIA",
    state: null,
    city: null,
    groupName: "IgniteHub Pan-India Suppliers, MSME & Trade",
    description:
      "Dedicated B2B procurement, wholesale distribution, manufacturing, and vendor collaboration channel.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubPanIndiaTradeDemo",
    maxCapacity: 950,
    joinClicks: 312,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "wa_pan_services",
    scope: "PAN_INDIA",
    state: null,
    city: null,
    groupName: "IgniteHub Pan-India Digital, Agencies & Services",
    description:
      "For SaaS founders, marketing agencies, consultants, finance & legal service providers across India.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubPanIndiaServicesDemo",
    maxCapacity: 880,
    joinClicks: 265,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "wa_kolkata",
    scope: "LOCATION",
    state: "West Bengal",
    city: "Kolkata",
    groupName: "IgniteHub Kolkata Founders & Trade Circle",
    description:
      "Active Kolkata & East India business networking group for local deals and meetups.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubKolkataCircleDemo",
    maxCapacity: 720,
    joinClicks: 194,
    isActive: true,
    sortOrder: 10,
  },
  {
    id: "wa_wb",
    scope: "LOCATION",
    state: "West Bengal",
    city: "Kolkata",
    groupName: "IgniteHub West Bengal B2B & MSME Hub",
    description:
      "State-wide West Bengal trade, manufacturing, and regional distributor group.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubWestBengalDemo",
    maxCapacity: 640,
    joinClicks: 142,
    isActive: true,
    sortOrder: 11,
  },
  {
    id: "wa_mumbai",
    scope: "LOCATION",
    state: "Maharashtra",
    city: "Mumbai",
    groupName: "IgniteHub Mumbai & Thane Entrepreneurs",
    description:
      "High-velocity Mumbai metropolitan founder & finance/commerce networking group.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubMumbaiDemo",
    maxCapacity: 980,
    joinClicks: 287,
    isActive: true,
    sortOrder: 12,
  },
  {
    id: "wa_pune",
    scope: "LOCATION",
    state: "Maharashtra",
    city: "Pune",
    groupName: "IgniteHub Pune Tech & Manufacturing Club",
    description:
      "Pune B2B network connecting IT agencies, SaaS teams, and industrial suppliers.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubPuneDemo",
    maxCapacity: 760,
    joinClicks: 163,
    isActive: true,
    sortOrder: 13,
  },
  {
    id: "wa_delhi",
    scope: "LOCATION",
    state: "Delhi NCR",
    city: "New Delhi",
    groupName: "IgniteHub Delhi NCR Business Leaders",
    description:
      "Delhi, Gurugram, and Noida B2B deals, retail distribution, and corporate services.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubDelhiNCRDemo",
    maxCapacity: 920,
    joinClicks: 251,
    isActive: true,
    sortOrder: 14,
  },
  {
    id: "wa_bengaluru",
    scope: "LOCATION",
    state: "Karnataka",
    city: "Bengaluru",
    groupName: "IgniteHub Bengaluru Founders & SaaS Circle",
    description:
      "Startups, tech agencies, D2C brands, and B2B partnerships in Bengaluru.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubBengaluruDemo",
    maxCapacity: 860,
    joinClicks: 229,
    isActive: true,
    sortOrder: 15,
  },
  {
    id: "wa_ahmedabad",
    scope: "LOCATION",
    state: "Gujarat",
    city: "Ahmedabad",
    groupName: "IgniteHub Gujarat Industrial & Export Hub",
    description:
      "Ahmedabad & Surat manufacturing, textiles, pharma, and export business group.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubAhmedabadDemo",
    maxCapacity: 680,
    joinClicks: 176,
    isActive: true,
    sortOrder: 16,
  },
  {
    id: "wa_hyderabad",
    scope: "LOCATION",
    state: "Telangana",
    city: "Hyderabad",
    groupName: "IgniteHub Hyderabad Business Exchange",
    description:
      "Hyderabad enterprise, IT services, real estate, and pharma business community.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubHyderabadDemo",
    maxCapacity: 590,
    joinClicks: 138,
    isActive: true,
    sortOrder: 17,
  },
  {
    id: "wa_chennai",
    scope: "LOCATION",
    state: "Tamil Nadu",
    city: "Chennai",
    groupName: "IgniteHub Chennai & South Trade Network",
    description:
      "Chennai industrial, logistics, SaaS, and commercial business owners.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubChennaiDemo",
    maxCapacity: 540,
    joinClicks: 121,
    isActive: true,
    sortOrder: 18,
  },
  {
    id: "wa_other_startups",
    scope: "OTHER",
    state: null,
    city: null,
    groupName: "Pan-India Startups, Hiring & Mentor Circle",
    description:
      "Special-interest channel for startup founders, hiring/internship opportunities, and mentor collaborations.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubStartupsMentorsDemo",
    maxCapacity: 820,
    joinClicks: 184,
    isActive: true,
    sortOrder: 30,
  },
  {
    id: "wa_other_deals",
    scope: "OTHER",
    state: null,
    city: null,
    groupName: "Member Partner Offers, Tools & B2B Deals",
    description:
      "Dedicated community board for exclusive partner discounts, B2B software deals, and vendor requirements.",
    inviteUrl: "https://chat.whatsapp.com/IgniteHubPartnerDealsDemo",
    maxCapacity: 650,
    joinClicks: 147,
    isActive: true,
    sortOrder: 31,
  },
];

export const DEFAULT_COMMUNITY_EVENTS: FallbackCommunityEvent[] = [
  {
    id: "evt_pan_india_mixer",
    title: "Pan-India B2B Founders Networking Mixer",
    eventType: "MEETUP",
    eventDateLabel: "Every 1st Friday • 6:00 PM IST",
    locationLabel: "Online (Zoom / Live Link on Group)",
    description:
      "Structured 60-second business pitches, buyer-seller requirement exchange, and direct Pan-India referral breakout rooms.",
    registrationUrl: "/register",
    isFeatured: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "evt_growth_webinar",
    title: "Weekly Growth Webinar: Sales, Marketing & B2B Leads",
    eventType: "WEBINAR",
    eventDateLabel: "Every Wednesday • 7:30 PM IST",
    locationLabel: "Online Expert Session",
    description:
      "Practical sessions led by experienced founders covering B2B sales pipelines, digital marketing, leadership, and tech automation.",
    registrationUrl: "/register",
    isFeatured: false,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "evt_pune_chapter",
    title: "Pune & Maharashtra Entrepreneurs Roundtable",
    eventType: "MEETUP",
    eventDateLabel: "Monthly Saturday Meetup • 11:00 AM",
    locationLabel: "Pune, Maharashtra",
    description:
      "In-person founder coffee meetup for local vendor discovery, MSME collaborations, and regional trade partnerships.",
    registrationUrl: "/register",
    isFeatured: false,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: "evt_partnership_workshop",
    title: "MSME Partnership & Vendor Readiness Workshop",
    eventType: "WORKSHOP",
    eventDateLabel: "Bi-Weekly Thursday • 5:00 PM IST",
    locationLabel: "Online + Regional Hubs",
    description:
      "Interactive workshop on structuring high-trust B2B proposals, supplier agreements, and cross-city distribution channels.",
    registrationUrl: "/register",
    isFeatured: false,
    isActive: true,
    sortOrder: 4,
  },
];

export function buildDefaultSiteContentMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const d of DEFAULT_SITE_CONTENT) {
    map[d.key] = d.value;
  }
  return map;
}
