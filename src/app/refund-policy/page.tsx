import Link from "next/link";
import { BRAND_CONFIG } from "@/config/brand";

export const metadata = {
  title: "Refund & Cancellation Policy",
};

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Legal &amp; Billing Policy
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Refund &amp; Cancellation Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Effective Date: December 2026 • {BRAND_CONFIG.name} ({BRAND_CONFIG.legalEntity})
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              1. Strictly Non-Refundable &amp; Non-Transferable Payments
            </h2>
            <p className="mt-2">
              All payments made to {BRAND_CONFIG.legalEntity} for {BRAND_CONFIG.name} memberships, community access, event passes, promotional listings, or digital services are strictly non-refundable and non-transferable. Once a membership or service fee is processed, all transactions are final.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              2. Finality of Digital Access
            </h2>
            <p className="mt-2">
              Because curated Pan-India, City/State, and specialized WhatsApp Business community invitations and member benefits are activated immediately upon successful payment verification, no refunds, partial credits, cancellations, or transfers are granted after activation.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              3. Exclusions
            </h2>
            <p className="mt-2">
              Refunds or cancellations will not be issued for change of mind, lack of platform or group usage, incorrect membership tier selection, unused membership durations, disputes between community members, or account removal/suspension resulting from spam or violation of our{" "}
              <Link href="/terms" className="font-semibold text-orange-600 hover:underline">
                Terms of Service &amp; Community Guidelines
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              4. Failed Transactions &amp; Duplicate Bank Debits
            </h2>
            <p className="mt-2">
              If a gateway payment disconnects or remains incomplete, your registration stays preserved so you can retry payment smoothly without re-submitting your form. In the rare event that your bank account is debited twice for the same Order Reference or debited without membership activation, please email{" "}
              <a
                href={`mailto:${BRAND_CONFIG.email}`}
                className="font-semibold text-orange-600 hover:underline"
              >
                {BRAND_CONFIG.email}
              </a>{" "}
              with your Registration Code and bank transaction reference for verification and reconciliation within 5–7 working days.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              5. Governing Law &amp; Billing Address
            </h2>
            <p className="mt-2">
              All billing disputes and policies are governed by the laws of India, with exclusive jurisdiction in Pune, Maharashtra. Registered Office: {BRAND_CONFIG.legalEntity}, {BRAND_CONFIG.address}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
