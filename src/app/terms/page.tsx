import { BRAND_CONFIG } from "@/config/brand";

export const metadata = {
  title: "Terms, Refund & Cancellation Policy",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Legal &amp; Compliance
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Terms of Service, Refund &amp; Cancellation
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Effective Date: December 2026 • {BRAND_CONFIG.name}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              1. Membership Enrolment &amp; Access
            </h2>
            <p className="mt-2">
              Membership packages grant verified access to curated Pan-India and regional City/State WhatsApp Business groups as configured in our live group matrix. Access links are personalized for the enrolled member and must not be redistributed publicly.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              2. Payment Failures &amp; Duplicate Deductions
            </h2>
            <p className="mt-2">
              If a payment fails or disconnects at the payment gateway, our platform preserves your registration and displays a retry screen. In the rare event an amount is debited from your bank without membership activation, please share your Order Reference at{" "}
              <a
                href={`mailto:${BRAND_CONFIG.email}`}
                className="font-semibold text-orange-600 hover:underline"
              >
                {BRAND_CONFIG.email}
              </a>
              ; verified failed transactions are reconciled or refunded within 5–7 business days.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              3. Refund &amp; Cancellation Policy
            </h2>
            <p className="mt-2">
              Because digital community invitations and WhatsApp Business group access are unlocked immediately upon successful payment, completed activations are generally non-refundable once group links are accessed. Requests for accidental duplicate charges are processed back to the original payment method within 5–7 working days after verification.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              4. Community Conduct
            </h2>
            <p className="mt-2">
              {BRAND_CONFIG.name} reserves the right to remove any member who engages in spam, fraudulent trade offers, harassment, or repeated violation of group etiquette without refund.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
