import { BRAND_CONFIG } from "@/config/brand";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Legal &amp; Compliance
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Effective Date: December 2026 • {BRAND_CONFIG.name} ({BRAND_CONFIG.legalEntity})
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              We collect business and contact details you voluntarily provide during registration, event signups, or inquiries—including your full name, business name, category, email address, phone/WhatsApp number, state, city, and payment verification status. We also gather limited technical analytics (such as IP address, browser metadata, cookies, and non-intrusive page-visit progress) to protect platform security and help incomplete registrations resume smoothly.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              2. Confidential Community Onboarding Usage
            </h2>
            <p className="mt-2">
              The information shared during registration is kept strictly confidential and is used solely for community onboarding, membership verification, accurate Pan-India, City/State, and specialized WhatsApp Business group allocation, event updates, payment retry continuity, and member support.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              3. Payment &amp; Financial Security
            </h2>
            <p className="mt-2">
              We never store full debit/credit card numbers, CVVs, UPI PINs, or netbanking passwords on our servers. All online transactions are handled over encrypted payment gateway channels, and only Order References and verification status are retained for auditing and reconciliation.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              4. Zero Unsolicited Data Selling &amp; Access Controls
            </h2>
            <p className="mt-2">
              We never sell, rent, or trade member phone numbers or business directories to third-party telemarketers or data brokers. Administrative access to the member database is strictly restricted to verified, active {BRAND_CONFIG.name} operations administrators with role-based safeguards.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              5. Account &amp; Data Deletion Requests
            </h2>
            <p className="mt-2">
              Members may request profile updates, opt out of onboarding reminders, or submit an account and data deletion request at any time by emailing{" "}
              <a
                href={`mailto:${BRAND_CONFIG.email}`}
                className="font-semibold text-orange-600 hover:underline"
              >
                {BRAND_CONFIG.email}
              </a>{" "}
              or calling {BRAND_CONFIG.phone}. Office Address: {BRAND_CONFIG.legalEntity}, {BRAND_CONFIG.address}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
