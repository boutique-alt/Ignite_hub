"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { CheckCircle2, Plus, Save, Trash2, X } from "lucide-react";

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

interface NewPackageState {
  name: string;
  tagline: string;
  priceInInr: number;
  originalPriceInInr: string;
  billingLabel: string;
  badgeText: string;
  featuresText: string;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

const INITIAL_NEW_PACKAGE: NewPackageState = {
  name: "",
  tagline: "",
  priceInInr: 1999,
  originalPriceInInr: "3999",
  billingLabel: "Annual Membership",
  badgeText: "",
  featuresText:
    "1 Pan-India General Business Network Group\nCity/State WhatsApp Business Hubs",
  isFeatured: false,
  isActive: true,
  sortOrder: 10,
};

export function PackagesContentTab() {
  const [packages, setPackages] = useState<AdminPackage[]>([]);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newPkg, setNewPkg] = useState<NewPackageState>(INITIAL_NEW_PACKAGE);
  const [creating, setCreating] = useState(false);
  const [savingPkgId, setSavingPkgId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const reloadPackagesAndContent = useCallback(async () => {
    const [pkgRes, contentRes] = await Promise.all([
      fetch("/api/admin/packages"),
      fetch("/api/admin/content"),
    ]);
    if (pkgRes.ok) {
      const pkgData = await pkgRes.json();
      setPackages(pkgData.packages || []);
    }
    if (contentRes.ok) {
      const contentData = await contentRes.json();
      setContentItems(contentData.items || []);
    }
  }, []);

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

  const showNotice = (type: "success" | "error", text: string) => {
    setNotice({ type, text });
    if (type === "success") {
      window.setTimeout(() => setNotice(null), 4000);
    }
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

  const handleCreatePackage = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const features = newPkg.featuresText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (features.length === 0) {
      showNotice("error", "Add at least one package feature line.");
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/admin/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newPkg.name,
          tagline: newPkg.tagline,
          priceInInr: newPkg.priceInInr,
          originalPriceInInr: newPkg.originalPriceInInr
            ? Number(newPkg.originalPriceInInr)
            : null,
          billingLabel: newPkg.billingLabel,
          badgeText: newPkg.badgeText || null,
          features,
          isFeatured: newPkg.isFeatured,
          isActive: newPkg.isActive,
          sortOrder: newPkg.sortOrder,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotice("error", data.error || "Unable to create package.");
      } else {
        setShowCreateForm(false);
        setNewPkg(INITIAL_NEW_PACKAGE);
        await reloadPackagesAndContent();
        showNotice("success", `Created package "${data.package.name}".`);
      }
    } finally {
      setCreating(false);
    }
  };

  const savePackage = async (pkg: AdminPackage) => {
    setSavingPkgId(pkg.id);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/packages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pkg),
      });
      const data = await res.json();
      if (!res.ok) {
        showNotice("error", data.error || "Unable to save package.");
      } else {
        showNotice("success", `Saved package "${pkg.name}" — live on website!`);
      }
    } finally {
      setSavingPkgId(null);
    }
  };

  const deletePackage = async (pkg: AdminPackage) => {
    setSavingPkgId(pkg.id);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/packages?id=${encodeURIComponent(pkg.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        setConfirmDeleteId(null);
        showNotice("error", data.error || "Unable to delete package.");
      } else {
        setConfirmDeleteId(null);
        await reloadPackagesAndContent();
        showNotice("success", `Deleted package "${pkg.name}".`);
      }
    } finally {
      setSavingPkgId(null);
    }
  };

  const saveContent = async () => {
    setNotice(null);
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: contentItems.map((c) => ({ key: c.key, value: c.value })),
      }),
    });
    if (res.ok) {
      showNotice("success", "Website & Pop-up CMS copy updated live!");
    } else {
      showNotice("error", "Unable to save website content.");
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
      {notice && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice.text}
        </div>
      )}

      {/* Package Pricing Manager */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Membership Packages &amp; Pricing Control
            </h2>
            <p className="text-xs text-slate-500">
              Create, update, or archive pricing plans; changes update public pricing cards immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-600"
          >
            {showCreateForm ? (
              <>
                <X className="h-3.5 w-3.5" />
                Close Form
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add New Package
              </>
            )}
          </button>
        </div>

        {showCreateForm && (
          <form
            onSubmit={handleCreatePackage}
            className="rounded-2xl border border-orange-200 bg-white p-6 shadow-xs space-y-4"
          >
            <h3 className="font-display text-base font-bold text-slate-900">
              Create New Membership Package
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                  Package Name *
                </label>
                <input
                  type="text"
                  required
                  value={newPkg.name}
                  onChange={(e) =>
                    setNewPkg((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="e.g. Enterprise Hub"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                  Price (INR) *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={newPkg.priceInInr}
                  onChange={(e) =>
                    setNewPkg((p) => ({
                      ...p,
                      priceInInr: Number(e.target.value),
                    }))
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
                  value={newPkg.originalPriceInInr}
                  onChange={(e) =>
                    setNewPkg((p) => ({
                      ...p,
                      originalPriceInInr: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                  Billing Label *
                </label>
                <input
                  type="text"
                  required
                  value={newPkg.billingLabel}
                  onChange={(e) =>
                    setNewPkg((p) => ({ ...p, billingLabel: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                  Badge Text
                </label>
                <input
                  type="text"
                  value={newPkg.badgeText}
                  onChange={(e) =>
                    setNewPkg((p) => ({ ...p, badgeText: e.target.value }))
                  }
                  placeholder="Optional e.g. Best Value"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={newPkg.sortOrder}
                  onChange={(e) =>
                    setNewPkg((p) => ({
                      ...p,
                      sortOrder: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                  Tagline *
                </label>
                <input
                  type="text"
                  required
                  value={newPkg.tagline}
                  onChange={(e) =>
                    setNewPkg((p) => ({ ...p, tagline: e.target.value }))
                  }
                  placeholder="Short package summary"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                Features (One per line) *
              </label>
              <textarea
                rows={4}
                required
                value={newPkg.featuresText}
                onChange={(e) =>
                  setNewPkg((p) => ({ ...p, featuresText: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-xs">
                <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={newPkg.isFeatured}
                    onChange={(e) =>
                      setNewPkg((p) => ({ ...p, isFeatured: e.target.checked }))
                    }
                  />
                  Featured
                </label>
                <label className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={newPkg.isActive}
                    onChange={(e) =>
                      setNewPkg((p) => ({ ...p, isActive: e.target.checked }))
                    }
                  />
                  Active
                </label>
              </div>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" />
                {creating ? "Creating..." : "Create Package"}
              </button>
            </div>
          </form>
        )}

        <div className="grid gap-5 lg:grid-cols-3">
          {packages.map((pkg) => {
            const busy = savingPkgId === pkg.id;
            const confirmingDelete = confirmDeleteId === pkg.id;
            return (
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
                          updatePackageField(
                            pkg.id,
                            "priceInInr",
                            Number(e.target.value)
                          )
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

                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                        Billing Label
                      </label>
                      <input
                        type="text"
                        value={pkg.billingLabel}
                        onChange={(e) =>
                          updatePackageField(pkg.id, "billingLabel", e.target.value)
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                        Sort
                      </label>
                      <input
                        type="number"
                        value={pkg.sortOrder}
                        onChange={(e) =>
                          updatePackageField(
                            pkg.id,
                            "sortOrder",
                            Number(e.target.value)
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">
                      Badge Text
                    </label>
                    <input
                      type="text"
                      value={pkg.badgeText || ""}
                      onChange={(e) =>
                        updatePackageField(
                          pkg.id,
                          "badgeText",
                          e.target.value || null
                        )
                      }
                      placeholder="e.g. Most Popular"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
                    />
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
                      rows={4}
                      value={pkg.features.join("\n")}
                      onChange={(e) =>
                        updatePackageField(
                          pkg.id,
                          "features",
                          e.target.value
                            .split("\n")
                            .filter((line) => line.trim() !== "")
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
                          updatePackageField(
                            pkg.id,
                            "isFeatured",
                            e.target.checked
                          )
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

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => savePackage(pkg)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {busy ? "Saving..." : "Save Package"}
                  </button>

                  {confirmingDelete ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deletePackage(pkg)}
                        className="rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-xl border border-slate-200 px-2.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setConfirmDeleteId(pkg.id)}
                      aria-label={`Delete ${pkg.name}`}
                      className="rounded-xl border border-slate-200 p-2.5 text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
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
