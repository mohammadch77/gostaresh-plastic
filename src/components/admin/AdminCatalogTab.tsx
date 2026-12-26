"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Search,
  Save,
  Plus,
  X,
  FileSpreadsheet,
  Flame,
  ChevronRight,
  ChevronLeft,
  Database,
} from "lucide-react";
import { AdminVariantItem } from "./AdminTypes";

interface CategoryOption {
  id: number;
  name_fa: string;
  parent_id: number | null;
}

interface Props {
  categories: CategoryOption[];
  showToast: (msg: string) => void;
  onChanged: () => void;
}

interface RowEdit {
  variant_id: number;
  product_id: number;
  price: number;
  wholesale_price: number | null;
  stock: number;
  is_amazing: boolean;
}

export function AdminCatalogTab({ categories, showToast, onChanged }: Props) {
  const [items, setItems] = useState<AdminVariantItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [edits, setEdits] = useState<Record<number, RowEdit>>({});
  const [saving, setSaving] = useState(false);

  // Add Product Modal
  const [showAdd, setShowAdd] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newProd, setNewProd] = useState({
    title_fa: "",
    title_tr: "",
    title_en: "",
    sku: "",
    category_id: "",
    variant_label: "بسته استاندارد ۱ کیلویی",
    price: "",
    wholesale_price: "",
    stock: "25",
    expiry_date: "",
    emoji_visual: "🧁",
    description_fa: "",
  });

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams({ page: String(page), limit: "30" });
      if (q.trim()) sp.set("q", q.trim());
      const res = await fetch(`/api/admin/products?${sp.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setItems(d.items || []);
        setTotal(d.total || 0);
      }
    } finally {
      setLoading(false);
    }
  }, [page, q]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 220);
    return () => clearTimeout(t);
  }, [loadProducts]);

  const getRow = (item: AdminVariantItem): RowEdit => {
    return (
      edits[item.variant_id] || {
        variant_id: item.variant_id,
        product_id: item.product_id,
        price: Number(item.price),
        wholesale_price: item.wholesale_price ? Number(item.wholesale_price) : null,
        stock: Number(item.stock),
        is_amazing: Boolean(item.is_amazing),
      }
    );
  };

  const patchRow = (item: AdminVariantItem, patch: Partial<RowEdit>) => {
    setEdits((prev) => ({
      ...prev,
      [item.variant_id]: { ...getRow(item), ...patch },
    }));
  };

  const dirtyCount = Object.keys(edits).length;

  const handleBulkSave = async () => {
    if (dirtyCount === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates: Object.values(edits) }),
      });
      const d = await res.json();
      if (res.ok) {
        showToast(`${d.updatedCount} ردیف قیمت و موجودی با موفقیت ذخیره شد`);
        setEdits({});
        loadProducts();
        onChanged();
      } else {
        showToast(d.error || "خطا در ذخیره گروهی");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProd,
          category_id: newProd.category_id ? Number(newProd.category_id) : null,
          price: Number(newProd.price),
          wholesale_price: newProd.wholesale_price ? Number(newProd.wholesale_price) : null,
          stock: Number(newProd.stock),
        }),
      });
      const d = await res.json();
      if (res.ok) {
        showToast(`محصول «${newProd.title_fa}» به کاتالوگ اضافه شد`);
        setShowAdd(false);
        setNewProd({
          title_fa: "",
          title_tr: "",
          title_en: "",
          sku: "",
          category_id: "",
          variant_label: "بسته استاندارد ۱ کیلویی",
          price: "",
          wholesale_price: "",
          stock: "25",
          expiry_date: "",
          emoji_visual: "🧁",
          description_fa: "",
        });
        loadProducts();
        onChanged();
      } else {
        showToast(d.error || "خطا در ثبت محصول");
      }
    } finally {
      setCreating(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / 30));

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <div className="bg-white border border-dk-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-extrabold text-dk-main flex items-center gap-2">
            میز مدیریت سریع کالا، تنوع قیمت و موجودی
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-brand-primary/10 text-brand-primary inline-flex items-center gap-1">
              <Database className="w-3 h-3" /> ظرفیت ۱۰٬۰۰۰+ محصول
            </span>
          </h1>
          <p className="text-xs text-dk-muted mt-0.5">
            تغییر قیمت تکی، قیمت عمده، موجودی انبار و وضعیت پیشنهاد شگفت‌انگیز به‌صورت گروهی در یک جدول
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/admin/export?type=products"
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border border-dk-border bg-white hover:bg-dk-bg text-dk-main"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            خروجی اکسل
          </a>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-brand-espresso text-white hover:opacity-95"
          >
            <Plus className="w-4 h-4" />
            افزودن محصول جدید
          </button>
          <button
            disabled={dirtyCount === 0 || saving}
            onClick={handleBulkSave}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-brand-primary text-white hover:bg-brand-primaryDark disabled:opacity-40"
          >
            <Save className="w-4 h-4" />
            {saving ? "در حال ذخیره..." : `ذخیره گروهی تغییرات (${dirtyCount})`}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-dk-border rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-dk-muted absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="جستجوی سریع با نام محصول، SKU یا کد تنوع..."
            className="w-full bg-dk-surface rounded-xl pr-9 pl-3 py-2 text-xs text-dk-main outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>
        <div className="text-xs text-dk-muted">
          نمایش <strong className="text-dk-main">{items.length}</strong> از{" "}
          <strong className="text-dk-main">{total}</strong> تنوع ثبت‌شده
        </div>
      </div>

      {/* Bulk Spreadsheet Table */}
      <div className="bg-white border border-dk-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-dk-bg text-dk-muted border-b border-dk-borderLight">
              <tr>
                <th className="text-right py-3 px-3 font-bold">محصول و تنوع</th>
                <th className="text-right py-3 px-3 font-bold">دسته / SKU</th>
                <th className="text-right py-3 px-3 font-bold">قیمت مصرف‌کننده (تومان)</th>
                <th className="text-right py-3 px-3 font-bold">قیمت عمده قنادان (تومان)</th>
                <th className="text-right py-3 px-3 font-bold">موجودی انبار</th>
                <th className="text-center py-3 px-3 font-bold">شگفت‌انگیز</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dk-borderLight">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-dk-muted">
                    در حال بارگذاری فهرست کالاها...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-dk-muted">
                    کالایی با این جستجو یافت نشد.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const row = getRow(item);
                  const isDirty = Boolean(edits[item.variant_id]);
                  return (
                    <tr
                      key={item.variant_id}
                      className={isDirty ? "bg-amber-50/50" : "hover:bg-dk-bg/50"}
                    >
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xl w-8 h-8 rounded-lg bg-dk-surface flex items-center justify-center shrink-0">
                            {item.emoji_visual || "🧁"}
                          </span>
                          <div>
                            <div className="font-bold text-dk-main">{item.title_fa}</div>
                            <div className="text-[11px] text-dk-muted">
                              تنوع: {item.label_fa}
                              {item.expiry_date && (
                                <span className="mr-2 text-rose-600">• انقضا: {item.expiry_date}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="text-dk-body font-medium">{item.category_fa || "عمومی"}</div>
                        <div className="text-[11px] text-dk-muted font-mono">{item.variant_sku}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          value={row.price}
                          onChange={(e) => patchRow(item, { price: Number(e.target.value) })}
                          className="w-32 border border-dk-border rounded-lg px-2.5 py-1.5 text-xs font-bold text-dk-main bg-white focus:border-brand-primary outline-none"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          value={row.wholesale_price ?? ""}
                          placeholder="—"
                          onChange={(e) =>
                            patchRow(item, {
                              wholesale_price: e.target.value ? Number(e.target.value) : null,
                            })
                          }
                          className="w-32 border border-dk-border rounded-lg px-2.5 py-1.5 text-xs font-bold text-violet-700 bg-white focus:border-brand-pro outline-none"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="number"
                          value={row.stock}
                          onChange={(e) => patchRow(item, { stock: Number(e.target.value) })}
                          className={`w-20 border rounded-lg px-2.5 py-1.5 text-xs font-extrabold outline-none ${
                            row.stock <= 5
                              ? "border-rose-300 bg-rose-50 text-rose-700"
                              : "border-dk-border bg-white text-dk-main"
                          }`}
                        />
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => patchRow(item, { is_amazing: !row.is_amazing })}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                            row.is_amazing
                              ? "bg-brand-primary text-white border-brand-primary"
                              : "bg-white text-dk-muted border-dk-border hover:border-brand-primary"
                          }`}
                        >
                          <Flame className="w-3 h-3" />
                          {row.is_amazing ? "فعال" : "خیر"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-dk-borderLight flex items-center justify-between text-xs">
          <span className="text-dk-muted">
            صفحه {page} از {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-dk-border disabled:opacity-40 hover:bg-dk-bg"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-dk-border disabled:opacity-40 hover:bg-dk-bg"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add Product Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="px-5 py-4 border-b border-dk-borderLight flex items-center justify-between sticky top-0 bg-white">
              <h3 className="font-extrabold text-sm text-dk-main">افزودن محصول جدید (پشتیبانی دوزبانه)</h3>
              <button onClick={() => setShowAdd(false)} className="p-1 rounded-lg hover:bg-dk-surface">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-bold text-dk-main mb-1">عنوان فارسی محصول *</label>
                <input
                  required
                  value={newProd.title_fa}
                  onChange={(e) => setNewProd({ ...newProd, title_fa: e.target.value })}
                  placeholder="مثلاً: قالب سیلیکونی مافین ۱۲ خانه نسوز"
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1">عنوان ترکی (Türkçe)</label>
                <input
                  value={newProd.title_tr}
                  onChange={(e) => setNewProd({ ...newProd, title_tr: e.target.value })}
                  placeholder="12'li Silikon Muffin Kalıbı"
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1">عنوان انگلیسی (English)</label>
                <input
                  value={newProd.title_en}
                  onChange={(e) => setNewProd({ ...newProd, title_en: e.target.value })}
                  placeholder="12-Cup Silicone Muffin Mold"
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1">دسته‌بندی</label>
                <select
                  value={newProd.category_id}
                  onChange={(e) => setNewProd({ ...newProd, category_id: e.target.value })}
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none bg-white"
                >
                  <option value="">انتخاب دسته‌بندی...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parent_id ? "↳ " : ""}
                      {c.name_fa}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1">کد کالا (SKU)</label>
                <input
                  value={newProd.sku}
                  onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                  placeholder="اختیاری (تولید خودکار)"
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1">قیمت مصرف‌کننده (تومان) *</label>
                <input
                  required
                  type="number"
                  value={newProd.price}
                  onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                  placeholder="245000"
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1">قیمت عمده / کارتن (تومان)</label>
                <input
                  type="number"
                  value={newProd.wholesale_price}
                  onChange={(e) => setNewProd({ ...newProd, wholesale_price: e.target.value })}
                  placeholder="210000"
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1">برچسب تنوع (وزن / سایز)</label>
                <input
                  value={newProd.variant_label}
                  onChange={(e) => setNewProd({ ...newProd, variant_label: e.target.value })}
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1">موجودی اولیه</label>
                <input
                  type="number"
                  value={newProd.stock}
                  onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1">تاریخ انقضا (برای مواد غذایی)</label>
                <input
                  type="date"
                  value={newProd.expiry_date}
                  onChange={(e) => setNewProd({ ...newProd, expiry_date: e.target.value })}
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1">آیکون نمایشی</label>
                <input
                  value={newProd.emoji_visual}
                  onChange={(e) => setNewProd({ ...newProd, emoji_visual: e.target.value })}
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none text-base"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-dk-main mb-1">توضیحات و راهنمای مصرف محصول</label>
                <textarea
                  rows={3}
                  value={newProd.description_fa}
                  onChange={(e) => setNewProd({ ...newProd, description_fa: e.target.value })}
                  placeholder="توضیحات تخصصی درباره کاربرد در قنادی، نگهداری و بسته‌بندی..."
                  className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-4 py-2 rounded-xl border border-dk-border text-dk-body font-bold"
                >
                  انصراف
                </button>
                <button
                  disabled={creating}
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-primary text-white font-bold hover:bg-brand-primaryDark disabled:opacity-60"
                >
                  {creating ? "در حال ثبت..." : "ثبت محصول در فروشگاه"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
