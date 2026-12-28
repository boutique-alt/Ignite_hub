export interface BrandConfig {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  phaseLabel: string;
  email: string;
  phone: string;
  whatsappSupportNumber: string;
  city: string;
  state: string;
  address: string;
  googleMapEmbedUrl: string;
  googleMapDirectUrl: string;
  currencySymbol: string;
  marketingCredit: string;
  theme: {
    primaryHex: string;
    accentHex: string;
    surfaceHex: string;
    whatsappHex: string;
  };
}

/**
 * Centralized Brand & Theme Configuration.
 * Update name, logo copy, contact info, or theme colors here when client
 * finalizes rebranding—changes propagate across all public, funnel, and admin pages.
 */
export const BRAND_CONFIG: BrandConfig = {
  name: "IgniteHub",
  shortName: "IH",
  tagline: "Pan-India Business Networking & Growth Community",
  description:
    "Connect with verified entrepreneurs, founders, and business owners across India through curated Pan-India and city-level WhatsApp Business communities.",
  phaseLabel: "Phase 1",
  email: "connect@ignitehub.in",
  phone: "+91 82400 17974",
  whatsappSupportNumber: "918240017974",
  city: "Kolkata",
  state: "West Bengal",
  address: "Sector V, Salt Lake, Kolkata, West Bengal 700091, India",
  googleMapEmbedUrl:
    "https://www.google.com/maps?q=Salt+Lake+Sector+V+Kolkata+West+Bengal+India&output=embed",
  googleMapDirectUrl:
    "https://www.google.com/maps/search/?api=1&query=Salt+Lake+Sector+V+Kolkata+West+Bengal+India",
  currencySymbol: "₹",
  marketingCredit: "Pixel Solution",
  theme: {
    primaryHex: "#0F172A",
    accentHex: "#F97316",
    surfaceHex: "#F8FAFC",
    whatsappHex: "#16A34A",
  },
};
