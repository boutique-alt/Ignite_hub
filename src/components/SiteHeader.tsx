"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, ShieldCheck, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Benefits", href: "/benefits" },
  { label: "Packages", href: "/package-details" },
  { label: "Community", href: "/community" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname.startsWith("/admin/dashboard")) {
    return null;
  }

  const isHome = pathname === "/";

  return (
    <header
      className={cn(
        "z-40 w-full pointer-events-none",
        isHome
          ? "fixed inset-x-0 top-0 pt-3 md:pt-5 lg:pt-6"
          : "sticky top-0 pt-3 md:pt-4 pb-2 bg-[#F8FAFC]/80 backdrop-blur-xs"
      )}
    >
      <div className="pointer-events-auto mx-auto w-[92%] md:w-[94%] lg:w-[95%] 2xl:w-[85%] max-w-[1632px]">
        <div className="flex h-[60px] md:h-[66px] lg:h-[72px] items-center justify-between rounded-[50px] border border-slate-200/80 bg-white/92 px-3.5 sm:px-5 lg:px-6 2xl:px-7 shadow-[0_12px_36px_-10px_rgba(7,26,59,0.09)] backdrop-blur-md">
          <BrandLogo darkText />

          <nav
            className="hidden items-center lg:flex lg:gap-1.5 xl:gap-3 2xl:gap-5"
            aria-label="Main navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative inline-flex items-center justify-center whitespace-nowrap rounded-full lg:px-3.5 xl:px-4 2xl:px-5 py-2.5 lg:text-[14px] 2xl:text-[15px] transition-colors",
                    active
                      ? "bg-[#FFF1E6] font-semibold text-[#FF6B00]"
                      : "font-medium text-[#071A3B] hover:bg-orange-50/60 hover:text-[#FF6B00]"
                  )}
                >
                  {item.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 left-3 right-3 2xl:left-4 2xl:right-4 h-[2px] rounded-full bg-[#FF6B00]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center lg:flex lg:gap-3 xl:gap-4 2xl:gap-5 shrink-0">
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 lg:text-[14px] 2xl:text-[15px] font-medium text-[#071A3B] transition-colors hover:bg-slate-100 hover:text-[#FF6B00]"
            >
              <ShieldCheck className="h-4 w-4 text-[#3B4A63]" aria-hidden="true" />
              <span>Admin</span>
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#FF6B00] lg:px-5 2xl:px-6 py-2.5 lg:py-3 lg:text-[14px] 2xl:text-[15px] font-semibold text-white shadow-[0_8px_20px_-4px_rgba(255,107,0,0.45)] transition-all hover:bg-[#EA580C] hover:shadow-[0_10px_24px_-4px_rgba(255,107,0,0.55)]"
            >
              <span>Join Network</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/90 bg-white text-[#071A3B] transition-colors hover:bg-slate-50 lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="mt-2 rounded-3xl border border-slate-200 bg-white p-4 shadow-xl lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-2xl px-4 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[#FFF1E6] font-semibold text-[#FF6B00]"
                        : "text-[#071A3B] hover:bg-slate-50"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/faq"
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl px-4 py-2.5 text-sm font-medium text-[#071A3B] hover:bg-slate-50"
              >
                FAQ
              </Link>
              <Link
                href="/admin/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-2xl px-4 py-2.5 text-sm font-medium text-[#3B4A63] hover:bg-slate-50"
              >
                Admin Portal
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6B00] px-5 py-3 text-sm font-semibold text-white"
              >
                Join Network
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
