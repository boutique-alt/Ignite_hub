"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";

interface AdminPackage {
  id: string;
  name: string;
  tagline: string;
  priceInInr: number;
  originalPriceInInr: number | null;
  billingLabel: string;
  badgeText: string | null;
  features: string[];
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

interface ContentItem {
  key: string;
  section: string;
  label: string;
  value: string;
}

export function PackagesContentTab() {
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([fetch("/api/admin/packages"), fetch("/api/admin/content")])
      .then(async ([pkgRes, contentRes]) => {
        if (!active) return;
        if (pkgRes.ok) {
          const pkgData = await pkgRes.json();
          if (active) setPackages(pkgData.packages || []);
        }
        if (contentRes.ok) {
          const contentData = await contentRes.json();
          if (active) setContentItems(contentData.items || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const showSaved = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(""), 3000);
  };

  const updatePackageField = (
    id: string,
    field: keyof AdminPackage,
    value: string | number | boolean | string[] | null
  ) => {
    setPackages((prev) =>
      prev.map((pkg) => (pkg.id === id ? { ...pkg, [field]: value } : pkg))
    );
  };

  const savePackage = async (pkg: AdminPackage) => {
    const res = await fetch("/api/admin/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pkg),
    });
    if (res.ok) {
      showSaved(`Saved package "${pkg.name}" — live on website!`);
    }
  };

  const saveContent = async () => {
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: contentItems.map((c) => ({ key: c.key, value: c.value })),
      }),
    });
    if (res.ok) {
      showSaved("Website & Pop-up CMS copy updated live!");
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
        Loading Packages &amp; CMS Content...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {savedNotice}
        </div>
      )}

      {/* Package Pricing Manager */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            Membership Packages &amp; Pricing Control
          </h2>
          <p className="text-xs text-slate-500">
            Changes update public pricing cards and registration checkout immediately.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                    Package Name
                  </label>
                  <input
                    type="text"
                    value={pkg.name}
                    onChange={(e) =>
                      updatePackageField(pkg.id, "name", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                      Price (INR)
                    </label>
                    <input
                      type="number"
                      value={pkg.priceInInr}
                      onChange={(e) =>
                        updatePackageField(pkg.id, "priceInInr", Number(e.target.value))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                      Strike Price (INR)
                    </label>
                    <input
                      type="number"
                      value={pkg.originalPriceInInr || ""}
                      onChange={(e) =>
                        updatePackageField(
                          pkg.id,
                          "originalPriceInInr",
                          e.target.value ? Number(e.target.value) : null
                        )
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={pkg.tagline}
                    onChange={(e) =>
                      updatePackageField(pkg.id, "tagline", e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                    Features (One per line)
                  </label>
                  <textarea
                    rows={5}
                    value={pkg.features.join("\n")}
                    onChange={(e) =>
                      updatePackageField(
                        pkg.id,
                        "features",
                        e.target.value.split("\n").filter((line) => line.trim() !== "")
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                  />
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={pkg.isFeatured}
                      onChange={(e) =>
                        updatePackageField(pkg.id, "isFeatured", e.target.checked)
                      }
                    />
                    Featured
                  </label>
                  <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={pkg.isActive}
                      onChange={(e) =>
                        updatePackageField(pkg.id, "isActive", e.target.checked)
                      }
                    />
                    Active
                  </label>
                </div>
              </div>

              <button
                type="button"
                onClick={() => savePackage(pkg)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-600"
              >
                <Save className="h-3.5 w-3.5" />
                Save Package
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Site Content CMS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Website &amp; Pop-up Content CMS
            </h2>
            <p className="text-xs text-slate-500">
              Edit Homepage copy, About story, and recurring registration pop-up messaging.
            </p>
          </div>
          <button
            type="button"
            onClick={saveContent}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-semibold text-white hover:bg-orange-600"
          >
            <Save className="h-3.5 w-3.5" />
            Publish All Content Changes
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {contentItems.map((item) => (
            <div key={item.key} className="space-y-1">
              <label className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>{item.label}</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">
                  {item.section}
                </span>
              </label>
              <textarea
                rows={item.value.length > 90 ? 3 : 2}
                value={item.value}
                onChange={(e) =>
                  setContentItems((prev) =>
                    prev.map((c) =>
                      c.key === item.key ? { ...c, value: e.target.value } : c
                    )
                  )
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-orange-500"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
