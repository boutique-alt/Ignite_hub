"use client";

import { usePathname } from "next/navigation";
import { BRAND_CONFIG } from "@/config/brand";
import { cn } from "@/lib/utils";

export function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const isHome = pathname === "/";
  const hasBottomBar =
    !isHome &&
    !pathname.startsWith("/register") &&
    !pathname.startsWith("/thank-you") &&
    !pathname.startsWith("/payment");

  const message = encodeURIComponent(
    `Hello ${BRAND_CONFIG.name} team, I want to know more about membership and city WhatsApp business groups.`
  );
  const href = `https://wa.me/${BRAND_CONFIG.whatsappSupportNumber}?text=${message}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp Help"
      style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}
      className={cn(
        "fixed right-3.5 z-30 inline-flex items-center gap-1.5 rounded-full bg-[#22C55E] px-3.5 py-2 text-[12px] font-semibold text-white shadow-[0_10px_24px_-4px_rgba(34,197,94,0.45)] transition-transform duration-200 hover:scale-[1.03] hover:bg-[#16A34A] min-[375px]:right-4 min-[375px]:gap-2 min-[375px]:px-4 min-[375px]:py-2.5 min-[375px]:text-[13px] md:bottom-6 md:right-6 md:gap-2.5 md:px-5 md:py-3 md:text-[15px]",
        hasBottomBar ? "bottom-20" : "bottom-3.5 min-[375px]:bottom-4"
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 shrink-0 md:h-5 md:w-5"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        <path d="M9.5 9.5c.3 1.8 2.2 3.7 4 4l1.2-.9c.3-.2.7-.2 1 0l1.1.7c.3.2.4.6.2 1-.5.9-1.5 1.4-2.5 1.3-2.9-.4-5.7-3.2-6.1-6.1-.1-1 .4-2 1.3-2.5.4-.2.8-.1 1 .2l.7 1.1c.2.3.2.7 0 1l-.9 1.2z" />
      </svg>
      <span>WhatsApp Help</span>
    </a>
  );
}
