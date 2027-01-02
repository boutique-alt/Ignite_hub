import { Suspense } from "react";
import { connection } from "next/server";
import { getActivePackages } from "@/lib/content";
import { RegistrationForm } from "@/components/RegistrationForm";

export const metadata = {
  title: "Member Registration",
};

async function RegisterLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const [packages, params] = await Promise.all([getActivePackages(), searchParams]);

  const str = (key: string) => {
    const val = params[key];
    return typeof val === "string" ? val : undefined;
  };

  const packageSlug = str("package");

  return (
    <RegistrationForm
      key={packageSlug || "default"}
      packages={packages}
      initialPackageSlug={packageSlug}
      initialState={str("state")}
      initialCity={str("city")}
      initialName={str("name")}
      initialPhone={str("phone")}
    />
  );
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading registration form...
          </div>
        }
      >
        <RegisterLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
