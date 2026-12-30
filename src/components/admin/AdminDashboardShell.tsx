"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  ExternalLink,
  Eye,
  IndianRupee,
  LogOut,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { MembersTab } from "@/components/admin/MembersTab";
import { WhatsAppMatrixTab } from "@/components/admin/WhatsAppMatrixTab";
import { PackagesContentTab } from "@/components/admin/PackagesContentTab";
import { VisitorsInquiriesTab } from "@/components/admin/VisitorsInquiriesTab";
import { EventsTab } from "@/components/admin/EventsTab";
import { AdminTeamTab } from "@/components/admin/AdminTeamTab";
import { cn, formatInr } from "@/lib/utils";

type TabId = "members" | "whatsapp" | "events" | "cms" | "visitors" | "team";

interface AdminDashboardShellProps {
  adminName: string;
  adminEmail: string;
  adminRole: string;
  initialStats: {
    total: number;
    paidCount: number;
    unpaidCount: number;
    totalRevenue: number;
  };
}

export function AdminDashboardShell({
  adminName,
  adminEmail,
  adminRole,
  initialStats,
}: AdminDashboardShellProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("members");
  const [stats, setStats] = useState(initialStats);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const isSuperAdmin = adminRole === "SUPER_ADMIN";

  const tabs: Array<{ id: TabId; label: string; icon: typeof Users }> = [
    { id: "members", label: "Members (Paid / Unpaid)", icon: Users },
    { id: "whatsapp", label: "WhatsApp Location Matrix", icon: MessageCircle },
    { id: "events", label: "Community Events", icon: Calendar },
    { id: "cms", label: "Packages & Content CMS", icon: PackageCheck },
    { id: "visitors", label: "Visitors & Inquiries", icon: Eye },
    ...(isSuperAdmin
      ? [{ id: "team" as const, label: "Team & Security", icon: ShieldCheck }]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <BrandLogo darkText href="/" />
            <span className="hidden rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white sm:inline-block">
              Admin Control Center
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-slate-900">
                {adminName}{" "}
                <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                  {adminRole}
                </span>
              </p>
              <p className="text-[11px] text-slate-500">{adminEmail}</p>
            </div>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              View Site
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-600 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total Registrations
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-slate-900">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Paid Active Members
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-emerald-700">
              {stats.paidCount}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              Unpaid / Failed Leads
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-amber-700">
              {stats.unpaidCount}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white shadow-xs">
            <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-orange-400">
              <IndianRupee className="h-3.5 w-3.5" />
              Verified Revenue
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold">
              {formatInr(stats.totalRevenue)}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-orange-500 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Panel */}
        {activeTab === "members" && <MembersTab onStatsChange={setStats} />}
        {activeTab === "whatsapp" && <WhatsAppMatrixTab />}
        {activeTab === "events" && <EventsTab />}
        {activeTab === "cms" && <PackagesContentTab />}
        {activeTab === "visitors" && <VisitorsInquiriesTab />}
        {isSuperAdmin && activeTab === "team" && <AdminTeamTab />}
      </div>
    </div>
  );
}
