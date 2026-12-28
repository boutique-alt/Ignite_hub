import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FaqAccordion } from "@/components/FaqAccordion";

export const metadata = {
  title: "Frequently Asked Questions",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
          Help Center
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 text-base text-slate-600">
          Clear answers on membership enrolment, payment retry protection, and Pan-India + city WhatsApp group access.
        </p>
      </div>

      <div className="mt-10">
        <FaqAccordion />
      </div>

      <div className="mt-12 rounded-3xl bg-slate-900 p-8 text-center text-white">
        <h2 className="font-display text-2xl font-bold">Still have a question?</h2>
        <p className="mt-2 text-sm text-slate-300">
          Reach our onboarding desk anytime or begin your registration right away.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/contact"
            className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Contact Support
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
          >
            Join Network
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
