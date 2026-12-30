import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getVerifiedActiveAdmin } from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";

export const metadata = {
  title: "Admin Dashboard",
};

async function DashboardLoader() {
  await connection();
  const session = await getVerifiedActiveAdmin();
  if (!session) {
    redirect("/admin/login");
  }

  if (!isDatabaseConfigured()) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Admin Database Pending Setup
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            This deployment is currently running in UI Preview Mode without a cloud database attached.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
          >
            Back to Website
          </Link>
        </div>
      </div>
    );
  }

  await ensureDatabaseSeeded();
  const members = await prisma.member.findMany({
    select: { paymentStatus: true, amountInInr: true },
  });

  const paidCount = members.filter((m) => m.paymentStatus === "PAID").length;
  const unpaidCount = members.length - paidCount;
  const totalRevenue = members
    .filter((m) => m.paymentStatus === "PAID")
    .reduce((sum, m) => sum + m.amountInInr, 0);

  return (
    <AdminDashboardShell
      adminName={session.name}
      adminEmail={session.email}
      adminRole={session.role}
      initialStats={{
        total: members.length,
        paidCount,
        unpaidCount,
        totalRevenue,
      }}
    />
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
          Loading Admin Control Center...
        </div>
      }
    >
      <DashboardLoader />
    </Suspense>
  );
}
