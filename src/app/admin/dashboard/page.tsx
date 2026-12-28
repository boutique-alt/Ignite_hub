import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { AdminDashboardShell } from "@/components/admin/AdminDashboardShell";

export const metadata = {
  title: "Admin Dashboard",
};

async function DashboardLoader() {
  await connection();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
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
