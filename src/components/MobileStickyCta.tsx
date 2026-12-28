"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";

export function MobileStickyCta() {
  const pathname = usePathname();

  const hidden =
    pathname === "/" ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/thank-you") ||
    pathname.startsWith("/payment") ||
    pathname.startsWith("/admin");

  if (hidden) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur-md md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-900">
            Pan-India + City Groups
          </p>
          <p className="text-[11px] text-slate-500">Instant post-payment access</p>
        </div>
        <Link
          href="/register"
          className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm"
        >
          Enrol Now
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
