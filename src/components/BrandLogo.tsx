import Link from "next/link";
import { BRAND_CONFIG } from "@/config/brand";

interface BrandLogoProps {
  darkText?: boolean;
  href?: string;
}

export function BrandLogo({ darkText = true, href = "/" }: BrandLogoProps) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 md:gap-3 group shrink-0">
      <span className="relative flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-xl bg-[#071A3B] shadow-sm ring-1 ring-[#071A3B]/10 transition-transform duration-200 group-hover:scale-[1.03]">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5 md:h-6 md:w-6"
          aria-hidden="true"
        >
          <rect x="6" y="21" width="4.5" height="9" rx="1.2" fill="#FF6B00" />
          <rect x="12.5" y="16" width="4.5" height="14" rx="1.2" fill="#FF8533" />
          <rect x="19" y="11" width="4.5" height="19" rx="1.2" fill="#FF6B00" />
          <path
            d="M25.5 30V10.5M25.5 6L30.5 11.5H20.5L25.5 6Z"
            fill="#FDBA74"
            stroke="#FDBA74"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[18px] md:text-[21px] font-bold tracking-tight ${
            darkText ? "text-[#071A3B]" : "text-white"
          }`}
        >
          {BRAND_CONFIG.name.slice(0, 6)}
          <span className="text-[#FF6B00]">{BRAND_CONFIG.name.slice(6)}</span>
        </span>
        <span
          className={`mt-0.5 md:mt-1 text-[9px] md:text-[10px] font-semibold uppercase tracking-[0.09em] ${
            darkText ? "text-[#3B4A63]" : "text-slate-400"
          }`}
        >
          Business Network
        </span>
      </span>
    </Link>
  );
}
