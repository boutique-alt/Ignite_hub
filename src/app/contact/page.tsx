import { ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { ContactForm } from "@/components/ContactForm";

export const metadata = {
  title: "Contact Us",
};

export default function ContactPage() {
  const whatsappUrl = `https://wa.me/${BRAND_CONFIG.whatsappSupportNumber}?text=${encodeURIComponent(
    `Hello ${BRAND_CONFIG.name}, I would like to connect regarding membership.`
  )}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Contact Us
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-5xl">
          Connect With Our Onboarding Desk
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Have questions about your city WhatsApp business groups, payment methods, or enterprise memberships? Send us a message or visit our hub.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Office Address
                </p>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {BRAND_CONFIG.address}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Phone / Helpline
                </p>
                <a
                  href={`tel:${BRAND_CONFIG.phone.replace(/\s+/g, "")}`}
                  className="mt-1 block text-sm font-semibold text-slate-900 hover:text-orange-600"
                >
                  {BRAND_CONFIG.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Support Email
                </p>
                <a
                  href={`mailto:${BRAND_CONFIG.email}`}
                  className="mt-1 block text-sm font-semibold text-slate-900 hover:text-orange-600"
                >
                  {BRAND_CONFIG.email}
                </a>
              </div>
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <MessageCircle className="h-4 w-4" />
              Chat Directly on WhatsApp
            </a>
          </div>

          {/* Google Map Integration */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <span className="font-display text-sm font-bold text-slate-900">
                Google Map Location
              </span>
              <a
                href={BRAND_CONFIG.googleMapDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
              >
                Open in Maps
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <iframe
              title="IgniteHub Office Google Map"
              src={BRAND_CONFIG.googleMapEmbedUrl}
              className="h-64 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Send an Inquiry
          </h2>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            All inquiries are stored in our admin dashboard for quick follow-up.
          </p>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
