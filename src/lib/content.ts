import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import {
  buildDefaultSiteContentMap,
  DEFAULT_PACKAGES,
  DEFAULT_WHATSAPP_GROUPS,
} from "@/lib/fallback-data";

export interface PublicPackage {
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

export function parseFeatures(featuresJson: string): string[] {
  try {
    const parsed = JSON.parse(featuresJson);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export async function getSiteContentMap(): Promise<Record<string, string>> {
  const map = buildDefaultSiteContentMap();
  if (!isDatabaseConfigured()) return map;

  try {
    await ensureDatabaseSeeded();
    const rows = await prisma.siteContent.findMany();
    for (const row of rows) {
      map[row.key] = row.value;
    }
    return map;
  } catch {
    return map;
  }
}

export async function getActivePackages(): Promise<PublicPackage[]> {
  if (!isDatabaseConfigured()) return DEFAULT_PACKAGES;

  try {
    await ensureDatabaseSeeded();
    const packages = await prisma.package.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { priceInInr: "asc" }],
    });
    return packages.map((pkg) => ({
      id: pkg.id,
      slug: pkg.slug,
      name: pkg.name,
      tagline: pkg.tagline,
      priceInInr: pkg.priceInInr,
      originalPriceInInr: pkg.originalPriceInInr,
      billingLabel: pkg.billingLabel,
      badgeText: pkg.badgeText,
      features: parseFeatures(pkg.featuresJson),
      isFeatured: pkg.isFeatured,
      isActive: pkg.isActive,
      sortOrder: pkg.sortOrder,
    }));
  } catch {
    return DEFAULT_PACKAGES;
  }
}

export async function getActiveWhatsAppMatrix() {
  if (!isDatabaseConfigured()) return DEFAULT_WHATSAPP_GROUPS;

  try {
    await ensureDatabaseSeeded();
    return await prisma.whatsAppGroup.findMany({
      where: { isActive: true },
      orderBy: [{ scope: "asc" }, { sortOrder: "asc" }, { groupName: "asc" }],
    });
  } catch {
    return DEFAULT_WHATSAPP_GROUPS;
  }
}

export async function getMatchingWhatsAppGroups(state: string, city: string) {
  const allActive = await getActiveWhatsAppMatrix();

  const panIndia = allActive.filter((g) => g.scope === "PAN_INDIA");

  const exactCityMatches = allActive.filter(
    (g) =>
      g.scope === "LOCATION" &&
      g.state?.toLowerCase() === state.toLowerCase() &&
      g.city?.toLowerCase() === city.toLowerCase()
  );

  const stateFallbackMatches = allActive.filter(
    (g) =>
      g.scope === "LOCATION" &&
      g.state?.toLowerCase() === state.toLowerCase() &&
      !exactCityMatches.some((exact) => exact.id === g.id)
  );

  return {
    panIndia,
    locationGroups: [...exactCityMatches, ...stateFallbackMatches],
    hasExactCityMatch: exactCityMatches.length > 0,
  };
}
