import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import {
  buildDefaultSiteContentMap,
  DEFAULT_COMMUNITY_EVENTS,
  DEFAULT_PACKAGES,
  DEFAULT_WHATSAPP_GROUPS,
  FallbackCommunityEvent,
  FallbackWhatsAppGroup,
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

const CACHE_TTL_MS = 15_000;

interface PublicCacheEntry<T> {
  value: T;
  expiresAt: number;
}

const globalForPublicCache = globalThis as unknown as {
  ignitePublicCache?: {
    siteContent?: PublicCacheEntry<Record<string, string>>;
    packages?: PublicCacheEntry<PublicPackage[]>;
    whatsappMatrix?: PublicCacheEntry<FallbackWhatsAppGroup[]>;
    events?: PublicCacheEntry<FallbackCommunityEvent[]>;
  };
};

function getCacheStore() {
  if (!globalForPublicCache.ignitePublicCache) {
    globalForPublicCache.ignitePublicCache = {};
  }
  return globalForPublicCache.ignitePublicCache;
}

export function invalidatePublicContentCache(): void {
  globalForPublicCache.ignitePublicCache = {};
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
  const store = getCacheStore();
  if (store.siteContent && store.siteContent.expiresAt > Date.now()) {
    return store.siteContent.value;
  }

  const map = buildDefaultSiteContentMap();
  if (!isDatabaseConfigured()) return map;

  try {
    await ensureDatabaseSeeded();
    const rows = await prisma.siteContent.findMany();
    for (const row of rows) {
      map[row.key] = row.value;
    }
    store.siteContent = { value: map, expiresAt: Date.now() + CACHE_TTL_MS };
    return map;
  } catch {
    return map;
  }
}

export async function getActivePackages(): Promise<PublicPackage[]> {
  const store = getCacheStore();
  if (store.packages && store.packages.expiresAt > Date.now()) {
    return store.packages.value;
  }

  if (!isDatabaseConfigured()) return DEFAULT_PACKAGES;

  try {
    await ensureDatabaseSeeded();
    const packages = await prisma.package.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { priceInInr: "asc" }],
    });
    const mapped = packages.map((pkg) => ({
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
    store.packages = { value: mapped, expiresAt: Date.now() + CACHE_TTL_MS };
    return mapped;
  } catch {
    return DEFAULT_PACKAGES;
  }
}

export async function getActiveWhatsAppMatrix(): Promise<
  FallbackWhatsAppGroup[]
> {
  const store = getCacheStore();
  if (store.whatsappMatrix && store.whatsappMatrix.expiresAt > Date.now()) {
    return store.whatsappMatrix.value;
  }

  if (!isDatabaseConfigured()) return DEFAULT_WHATSAPP_GROUPS;

  try {
    await ensureDatabaseSeeded();
    const rows = await prisma.whatsAppGroup.findMany({
      where: { isActive: true },
      orderBy: [{ scope: "asc" }, { sortOrder: "asc" }, { groupName: "asc" }],
    });
    store.whatsappMatrix = {
      value: rows,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
    return rows;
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

  const otherGroups = allActive.filter((g) => g.scope === "OTHER");

  return {
    panIndia,
    locationGroups: [...exactCityMatches, ...stateFallbackMatches],
    otherGroups,
    hasExactCityMatch: exactCityMatches.length > 0,
  };
}

export async function getActiveCommunityEvents(): Promise<
  FallbackCommunityEvent[]
> {
  const store = getCacheStore();
  if (store.events && store.events.expiresAt > Date.now()) {
    return store.events.value;
  }

  if (!isDatabaseConfigured()) return DEFAULT_COMMUNITY_EVENTS;

  try {
    await ensureDatabaseSeeded();
    const rows = await prisma.communityEvent.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    store.events = { value: rows, expiresAt: Date.now() + CACHE_TTL_MS };
    return rows;
  } catch {
    return DEFAULT_COMMUNITY_EVENTS;
  }
}
