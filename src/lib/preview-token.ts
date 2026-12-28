export interface PreviewMemberPayload {
  id: string;
  registrationCode: string;
  fullName: string;
  businessName: string;
  businessCategory: string;
  email: string;
  phone: string;
  state: string;
  city: string;
  packageId: string;
  packageName: string;
  amountInInr: number;
  paymentStatus: "PENDING" | "PAID" | "FAILED" | "INCOMPLETE";
  orderRef: string;
  paymentMethod?: string | null;
  failureReason?: string | null;
  paidAt?: string | null;
}

export function encodePreviewToken(payload: PreviewMemberPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

export function decodePreviewToken(
  token: string | undefined | null
): PreviewMemberPayload | null {
  if (!token) return null;
  try {
    const raw = Buffer.from(token, "base64url").toString("utf8");
    const parsed = JSON.parse(raw) as PreviewMemberPayload;
    if (!parsed || typeof parsed.fullName !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}
