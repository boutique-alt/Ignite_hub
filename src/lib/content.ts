import { prisma } from "@/lib/prisma";
import { DEFAULT_SITE_CONTENT, ensureDatabaseSeeded } from "@/lib/seed";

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
  await ensureDatabaseSeeded();
  const rows = await prisma.siteContent.findMany();
  const map: Record<string, string> = {};
  for (const d of DEFAULT_SITE_CONTENT) {
    map[d.key] = d.value;
  }
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}

export async function getActivePackages(): Promise<PublicPackage[]> {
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
}

export async function getActiveWhatsAppMatrix() {
  await ensureDatabaseSeeded();
  return prisma.whatsAppGroup.findMany({
    where: { isActive: true },
    orderBy: [{ scope: "asc" }, { sortOrder: "asc" }, { groupName: "asc" }],
  });
}

export async function getMatchingWhatsAppGroups(state: string, city: string) {
  await ensureDatabaseSeeded();
  const allActive = await prisma.whatsAppGroup.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { groupName: "asc" }],
  });

  const panIndia = allActive.filter((g) => g.scope === "PAN_INDIA");

  const exactCityMatches = allActive.filter(
    (g) =>
      g.scope === "LOCATION" &&
      g.state?.toLowerCase() === state.toLowerCase() &&
      g.city?.toLowerCase() === city.toLowerCase()
  );

  // Also include state-level or other same-state groups when exact city matches are fewer or city is "Other"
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
