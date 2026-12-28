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
          Effective Date: December 2026 • {BRAND_CONFIG.name}
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you register for a {BRAND_CONFIG.name} membership or submit a contact inquiry, we collect your name, business name, business category, email address, WhatsApp/mobile number, state, city, and transaction status. We also record non-intrusive session analytics (visited pages and reminder preferences) to help uncompleted visitors resume registration smoothly.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              2. How We Use Your Data
            </h2>
            <p className="mt-2">
              Your details are used strictly to verify your membership payment, allocate accurate Pan-India and City/State WhatsApp Business groups, provide payment retry continuity if a transaction fails, and deliver customer support.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              3. Payment Security
            </h2>
            <p className="mt-2">
              We do not store full credit/debit card numbers, UPI PINs, or netbanking credentials on our servers. All online payments are processed over encrypted payment gateway channels, and only order references and payment verification status are saved.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              4. Data Sharing &amp; Member Directory
            </h2>
            <p className="mt-2">
              We never sell member contact databases to third-party telemarketers. Access to the member roster is restricted to authorized {BRAND_CONFIG.name} administrators for community management and group allocation.
            </p>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold text-slate-900">
              5. Contact for Privacy Requests
            </h2>
            <p className="mt-2">
              For data correction or deletion requests, email{" "}
              <a
                href={`mailto:${BRAND_CONFIG.email}`}
                className="font-semibold text-orange-600 hover:underline"
              >
                {BRAND_CONFIG.email}
              </a>{" "}
              or call {BRAND_CONFIG.phone}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
