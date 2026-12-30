import Link from "next/link";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata = {
  title: "Terms of Service & Community Guidelines",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Legal &amp; Compliance
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Terms of Service &amp; Community Guidelines
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Effective Date: December 2026 • {BRAND_CONFIG.name} ({BRAND_CONFIG.legalEntity})
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              1. Membership Enrolment &amp; Group Access
            </h2>
            <p className="mt-2">
              Paid memberships grant verified access to curated Pan-India, regional City/State, and specialized WhatsApp Business communities as well as eligible networking events. All invite links are strictly personalized for enrolled members and must not be forwarded, scraped, or shared on public forums.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              2. Community Conduct &amp; Anti-Spam Policy
            </h2>
            <p className="mt-2">
              Members agree to uphold high-trust business conduct inside every community group and event. Unsolicited bulk promotions, misleading or fake business offers, abusive language, unauthorized data harvesting, and off-topic spam are strictly prohibited. Accounts violating community guidelines are subject to immediate moderation or suspension without refund.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              3. Refund &amp; Cancellation Reference
            </h2>
            <p className="mt-2">
              Because digital community access unlocks immediately upon payment confirmation, all memberships and digital services follow our non-refundable terms. Please review our full{" "}
              <Link
                href="/refund-policy"
                className="font-semibold text-orange-600 hover:underline"
              >
                Refund &amp; Cancellation Policy
              </Link>{" "}
              before completing enrolment.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              4. Independent Business Transactions
            </h2>
            <p className="mt-2">
              {BRAND_CONFIG.name} serves as a curated business networking facilitator connecting founders, vendors, and entrepreneurs. Members are solely responsible for independent commercial due diligence, invoicing, and agreements entered into with other members.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              5. Governing Law &amp; Jurisdiction
            </h2>
            <p className="mt-2">
              These Terms of Service are governed by the laws of India, and any disputes shall be subject to the exclusive jurisdiction of the competent courts in Pune, Maharashtra. Billing Entity: {BRAND_CONFIG.legalEntity}, {BRAND_CONFIG.address}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
