export interface BrandConfig {
  name: string;
  legalEntity: string;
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
  legalEntity: "Innokies Technology",
  shortName: "IH",
  tagline: "Pan-India Business Networking & Growth Community",
  description:
    "Connect with verified entrepreneurs, founders, and business owners across India through curated Pan-India, City, and Category WhatsApp Business communities & events.",
  phaseLabel: "Phase 1",
  email: "support@ignitehub.in",
  phone: "+91 82400 17974",
  whatsappSupportNumber: "918240017974",
  city: "Pune",
  state: "Maharashtra",
  address: "302, Indira Chamber, Tilak Road, Pune, Maharashtra 411030, India",
  googleMapEmbedUrl:
    "https://www.google.com/maps?q=302+Indira+Chamber+Tilak+Road+Pune+411030+India&output=embed",
  googleMapDirectUrl:
    "https://www.google.com/maps/search/?api=1&query=302+Indira+Chamber+Tilak+Road+Pune+411030+India",
  currencySymbol: "₹",
  marketingCredit: "Pixel Solution",
  theme: {
    primaryHex: "#0F172A",
    accentHex: "#F97316",
    surfaceHex: "#F8FAFC",
    whatsappHex: "#16A34A",
  },
};
