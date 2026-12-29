"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  QrCode,
  Download,
  Printer,
  Plus,
  Users,
  Shield,
  Handshake,
  Tag,
  Trash2,
  Bot,
  Send,
  Settings,
  Save,
  CheckCircle2,
  MapPin,
  ExternalLink,
  Pencil,
  Megaphone,
  Sparkles,
  Award,
} from "lucide-react";
import { formatPrice, TIER_META } from "@/lib/i18n";
import {
  AdminAffiliate,
  AdminBrand,
  AdminCoupon,
  AdminCustomer,
  AdminStaff,
  BotLogItem,
  QrItem,
  ROLE_LABELS,
} from "./AdminTypes";

/* ==================== 1. QR CODE STUDIO ==================== */
export function AdminQrTab({ showToast }: { showToast: (m: string) => void }) {
  const [items, setItems] = useState<QrItem[]>([]);
  const [title, setTitle] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [entityType, setEntityType] = useState("shelf_label");
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/qr?list=1");
    if (res.ok) {
      const d = await res.json();
      setItems(d.items || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, target_url: targetUrl, entity_type: entityType }),
      });
      const d = await res.json();
      if (res.ok) {
        showToast("کیوآرکد جدید ساخته و ذخیره شد");
        setTitle("");
        setTargetUrl("");
        load();
      } else {
        showToast(d.error || "خطا در ساخت کیوآرکد");
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-dk-border rounded-2xl p-5">
        <h1 className="text-base font-extrabold text-dk-main flex items-center gap-2">
          <QrCode className="w-5 h-5 text-brand-primary" />
          استودیوی تعریف و چاپ کیوآرکد (ویژه قفسه مغازه، کاتالوگ، کارت ویزیت و نقشه نشان)
        </h1>
        <form onSubmit={handleCreate} className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
          <div className="md:col-span-4">
            <label className="block font-bold text-dk-main mb-1">عنوان کیوآرکد</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: قفسه ظروف کریستالی مغازه"
              className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none focus:border-brand-primary"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block font-bold text-dk-main mb-1">لینک مقصد (سایت، محصول، بله یا نشان)</label>
            <input
              required
              dir="ltr"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="http://193.242.208.208:8510/products"
              className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none focus:border-brand-primary text-left"
            />
          </div>
          <div className="md:col-span-3 flex items-end gap-2">
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value)}
              className="flex-1 border border-dk-border rounded-xl px-2.5 py-2 bg-white"
            >
              <option value="shelf_label">لیبل قفسه مغازه</option>
              <option value="site">آدرس سایت</option>
              <option value="product">صفحه محصول</option>
              <option value="neshan">مسیریاب نشان</option>
              <option value="bale">کانال بله</option>
            </select>
            <button
              disabled={creating}
              type="submit"
              className="px-4 py-2 rounded-xl bg-brand-primary text-white font-bold hover:bg-brand-primaryDark shrink-0"
            >
              <Plus className="w-4 h-4 inline" /> ساخت
            </button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item.id} className="bg-white border border-dk-border rounded-2xl p-4 flex flex-col items-center text-center">
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-brand-primary/10 text-brand-primary mb-2">
              {item.entity_type}
            </span>
            <h3 className="font-extrabold text-sm text-dk-main">{item.title}</h3>
            <p className="text-[11px] text-dk-muted truncate max-w-full mt-0.5" dir="ltr">
              {item.target_url}
            </p>
            <div className="my-3 p-2.5 rounded-xl border border-dk-borderLight bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/qr?format=svg&url=${encodeURIComponent(item.target_url)}`}
                alt={item.title}
                className="w-36 h-36"
              />
            </div>
            <div className="flex items-center gap-2 w-full">
              <a
                href={`/api/qr?format=png&url=${encodeURIComponent(item.target_url)}`}
                download={`qr-${item.id}.png`}
                className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-bold py-2 rounded-xl bg-dk-surface text-dk-main hover:bg-dk-border/60"
              >
                <Download className="w-3.5 h-3.5" /> دانلود PNG
              </a>
              <button
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-1 text-xs font-bold py-2 rounded-xl bg-brand-espresso text-white hover:opacity-90"
              >
                <Printer className="w-3.5 h-3.5" /> چاپ لیبل
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 2. CUSTOMERS TIERS & RBAC STAFF ==================== */
export function AdminCustomersTab({ showToast }: { showToast: (m: string) => void }) {
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [staff, setStaff] = useState<AdminStaff[]>([]);
  const [newStaff, setNewStaff] = useState({
    full_name: "",
    phone: "",
    role: "warehouse",
    password: "Staff@1405",
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/customers");
    if (res.ok) {
      const d = await res.json();
      setCustomers(d.customers || []);
      setStaff(d.staff || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleTierChange = async (id: number, tier: string) => {
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, customer_tier: tier }),
    });
    if (res.ok) {
      showToast(`رده مشتری به «${TIER_META[tier]?.fa || tier}» تغییر یافت`);
      load();
    } else {
      const d = await res.json();
      showToast(d.error || "خطا در تغییر رده مشتری");
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newStaff),
    });
    const d = await res.json();
    if (res.ok) {
      showToast(`کارمند جدید «${newStaff.full_name}» با سطح دسترسی تعریف شد`);
      setNewStaff({ full_name: "", phone: "", role: "warehouse", password: "Staff@1405" });
      load();
    } else {
      showToast(d.error || "خطا در تعریف کارمند");
    }
  };

  return (
    <div className="space-y-5">
      {/* Customers Tiers */}
      <div className="bg-white border border-dk-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-dk-borderLight">
          <h1 className="text-base font-extrabold text-dk-main flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-primary" />
            رده‌بندی مشتریان (تخفیف خودکار در سبد خرید)
          </h1>
          <p className="text-xs text-dk-muted mt-0.5">
            خانگی (۰٪) • وفادار (۴٪) • قناد حرفه‌ای (۷٪) • عمده‌فروش و پخش (۱۲٪)
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-dk-bg text-dk-muted">
              <tr>
                <th className="text-right py-2.5 px-4 font-bold">مشتری</th>
                <th className="text-right py-2.5 px-4 font-bold">شهر</th>
                <th className="text-right py-2.5 px-4 font-bold">تعداد سفارش</th>
                <th className="text-right py-2.5 px-4 font-bold">مجموع خرید</th>
                <th className="text-right py-2.5 px-4 font-bold">رده مشتری و تخفیف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dk-borderLight">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-dk-bg/50">
                  <td className="py-2.5 px-4">
                    <div className="font-bold text-dk-main">{c.full_name || "مشتری فروشگاه"}</div>
                    <div className="text-[11px] text-dk-muted font-mono">{c.phone}</div>
                  </td>
                  <td className="py-2.5 px-4 text-dk-body">{c.city || "—"}</td>
                  <td className="py-2.5 px-4 font-bold">{c.orders_count}</td>
                  <td className="py-2.5 px-4 font-extrabold text-brand-espresso">
                    {formatPrice(c.total_spent)} ت
                  </td>
                  <td className="py-2.5 px-4">
                    <select
                      value={c.customer_tier}
                      onChange={(e) => handleTierChange(c.id, e.target.value)}
                      className="border border-dk-border rounded-xl px-2.5 py-1.5 text-xs font-bold bg-white"
                    >
                      {Object.entries(TIER_META).map(([k, meta]) => (
                        <option key={k} value={k}>
                          {meta.fa} ({meta.discount}٪ تخفیف)
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RBAC Staff */}
      <div className="bg-white border border-dk-border rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="text-sm font-extrabold text-dk-main flex items-center gap-2">
            <Shield className="w-4 h-4 text-violet-700" />
            مدیریت کارمندان و سطح دسترسی (RBAC)
          </h2>
          <p className="text-xs text-dk-muted mt-0.5">
            تعریف حساب جداگانه برای انباردار، اپراتور سفارش و حسابدار بدون دسترسی به تنظیمات حساس مدیر کل
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {staff.map((s) => {
            const rl = ROLE_LABELS[s.role] || { label: s.role, color: "bg-slate-100 text-slate-700" };
            return (
              <div key={s.id} className="border border-dk-border rounded-xl p-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs text-dk-main">{s.full_name}</div>
                  <div className="text-[11px] text-dk-muted font-mono mt-0.5">{s.phone}</div>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${rl.color}`}>
                  {rl.label}
                </span>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleAddStaff} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 pt-2 border-t border-dk-borderLight text-xs">
          <input
            required
            value={newStaff.full_name}
            onChange={(e) => setNewStaff({ ...newStaff, full_name: e.target.value })}
            placeholder="نام و نام خانوادگی کارمند"
            className="border border-dk-border rounded-xl px-3 py-2 outline-none"
          />
          <input
            required
            value={newStaff.phone}
            onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
            placeholder="شماره موبایل 09..."
            className="border border-dk-border rounded-xl px-3 py-2 outline-none font-mono"
          />
          <select
            value={newStaff.role}
            onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
            className="border border-dk-border rounded-xl px-3 py-2 bg-white"
          >
            <option value="warehouse">مسئول انبار و قیمت</option>
            <option value="order_operator">اپراتور سفارش و ارسال</option>
            <option value="accountant">حسابدار و مالی</option>
            <option value="super_admin">مدیر کل</option>
          </select>
          <input
            required
            value={newStaff.password}
            onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
            placeholder="رمز ورود"
            className="border border-dk-border rounded-xl px-3 py-2 outline-none font-mono"
          />
          <button
            type="submit"
            className="rounded-xl bg-brand-espresso text-white font-bold px-4 py-2 hover:opacity-90"
          >
            + افزودن کارمند
          </button>
        </form>
      </div>
    </div>
  );
}

/* ==================== 3. AFFILIATES ==================== */
export function AdminAffiliatesTab({ showToast }: { showToast: (m: string) => void }) {
  const [affs, setAffs] = useState<AdminAffiliate[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/affiliates");
    if (res.ok) {
      const d = await res.json();
      setAffs(d.affiliates || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateAff = async (payload: Record<string, unknown>, msg: string) => {
    const res = await fetch("/api/admin/affiliates", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      showToast(msg);
      load();
    } else {
      const d = await res.json();
      showToast(d.error || "خطا در بروزرسانی همکار");
    }
  };

  return (
    <div className="bg-white border border-dk-border rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-dk-borderLight">
        <h1 className="text-base font-extrabold text-dk-main flex items-center gap-2">
          <Handshake className="w-5 h-5 text-brand-primary" />
          مدیریت سیستم همکاری در فروش و تسویه پورسانت
        </h1>
        <p className="text-xs text-dk-muted mt-0.5">
          تنظیم درصد پورسانت هر بازاریاب/مربی قنادی، فعال‌سازی و ثبت تسویه‌حساب پورسانت‌ها
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-dk-bg text-dk-muted">
            <tr>
              <th className="text-right py-2.5 px-4 font-bold">همکار فروش</th>
              <th className="text-right py-2.5 px-4 font-bold">کد اختصاصی</th>
              <th className="text-right py-2.5 px-4 font-bold">پورسانت</th>
              <th className="text-right py-2.5 px-4 font-bold">فروش کل / سفارش</th>
              <th className="text-right py-2.5 px-4 font-bold">مانده قابل تسویه</th>
              <th className="text-right py-2.5 px-4 font-bold">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dk-borderLight">
            {affs.map((a) => {
              const due = Math.max(0, Number(a.total_commission) - Number(a.paid_commission));
              return (
                <tr key={a.id} className="hover:bg-dk-bg/50">
                  <td className="py-3 px-4">
                    <div className="font-bold text-dk-main">{a.full_name}</div>
                    <div className="text-[11px] text-dk-muted font-mono">{a.phone}</div>
                  </td>
                  <td className="py-3 px-4 font-mono font-extrabold text-brand-primary">
                    {a.referral_code}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={a.commission_percent}
                      onChange={(e) =>
                        updateAff(
                          { id: a.id, commission_percent: Number(e.target.value) },
                          `درصد پورسانت ${a.full_name} به ${e.target.value}٪ تغییر یافت`
                        )
                      }
                      className="border border-dk-border rounded-lg px-2 py-1 bg-white font-bold"
                    >
                      {[3, 5, 6, 7, 8, 10, 12].map((p) => (
                        <option key={p} value={p}>
                          {p}٪
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-dk-main">{formatPrice(a.total_sales)} ت</div>
                    <div className="text-[11px] text-dk-muted">{a.orders_count} سفارش موفق</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-extrabold text-emerald-700">{formatPrice(due)} ت</div>
                    <div className="text-[10px] text-dk-muted">
                      تسویه‌شده: {formatPrice(a.paid_commission)} ت
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      {due > 0 && (
                        <button
                          onClick={() =>
                            updateAff(
                              { id: a.id, payoutAmount: due },
                              `تسویه ${formatPrice(due)} تومان برای ${a.full_name} ثبت شد`
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px]"
                        >
                          ثبت تسویه
                        </button>
                      )}
                      <button
                        onClick={() =>
                          updateAff(
                            { id: a.id, status: a.status === "active" ? "suspended" : "active" },
                            `وضعیت ${a.full_name} بروزرسانی شد`
                          )
                        }
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                          a.status === "active"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-rose-200 bg-rose-50 text-rose-700"
                        }`}
                      >
                        {a.status === "active" ? "فعال" : "معلق"}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ==================== 4. COUPONS ==================== */
export function AdminCouponsTab({ showToast }: { showToast: (m: string) => void }) {
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [form, setForm] = useState({
    code: "",
    title_fa: "",
    discount_type: "percent",
    discount_value: "10",
    min_order_amount: "500000",
    allowed_tier: "",
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/coupons");
    if (res.ok) {
      const d = await res.json();
      setCoupons(d.coupons || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        discount_value: Number(form.discount_value),
        min_order_amount: Number(form.min_order_amount),
        allowed_tier: form.allowed_tier || null,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      showToast(`کد تخفیف ${form.code.toUpperCase()} فعال شد`);
      setForm({
        code: "",
        title_fa: "",
        discount_type: "percent",
        discount_value: "10",
        min_order_amount: "500000",
        allowed_tier: "",
      });
      load();
    } else {
      showToast(d.error || "خطا در ثبت کد تخفیف");
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/admin/coupons?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("کد تخفیف حذف شد");
      load();
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-dk-border rounded-2xl p-5">
        <h1 className="text-base font-extrabold text-dk-main flex items-center gap-2">
          <Tag className="w-5 h-5 text-brand-primary" />
          تعریف کدهای تخفیف (درصدی، مبلغ ثابت یا ارسال رایگان)
        </h1>
        <form onSubmit={handleCreate} className="mt-4 grid grid-cols-1 sm:grid-cols-6 gap-2.5 text-xs">
          <input
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="کد (مثلاً: YALDA15)"
            className="border border-dk-border rounded-xl px-3 py-2 font-mono uppercase outline-none"
          />
          <input
            required
            value={form.title_fa}
            onChange={(e) => setForm({ ...form, title_fa: e.target.value })}
            placeholder="عنوان کمپین"
            className="border border-dk-border rounded-xl px-3 py-2 outline-none"
          />
          <select
            value={form.discount_type}
            onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
            className="border border-dk-border rounded-xl px-3 py-2 bg-white"
          >
            <option value="percent">درصدی (٪)</option>
            <option value="fixed">مبلغ ثابت (تومان)</option>
            <option value="free_shipping">ارسال رایگان</option>
          </select>
          <input
            type="number"
            value={form.discount_value}
            onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
            placeholder="مقدار تخفیف"
            className="border border-dk-border rounded-xl px-3 py-2 outline-none"
          />
          <select
            value={form.allowed_tier}
            onChange={(e) => setForm({ ...form, allowed_tier: e.target.value })}
            className="border border-dk-border rounded-xl px-3 py-2 bg-white"
          >
            <option value="">همه مشتریان</option>
            <option value="pro_baker">فقط قنادان حرفه‌ای</option>
            <option value="wholesale">فقط عمده‌فروشان</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-brand-primary text-white font-bold px-4 py-2 hover:bg-brand-primaryDark"
          >
            + ساخت کد
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {coupons.map((c) => (
          <div key={c.id} className="bg-white border border-dk-border rounded-2xl p-4 flex items-start justify-between">
            <div>
              <span className="font-mono font-black text-sm px-2.5 py-1 rounded-lg bg-brand-primary/10 text-brand-primary">
                {c.code}
              </span>
              <div className="font-bold text-xs text-dk-main mt-2">{c.title_fa}</div>
              <div className="text-[11px] text-dk-muted mt-1">
                تخفیف:{" "}
                {c.discount_type === "percent"
                  ? `${c.discount_value}٪`
                  : c.discount_type === "free_shipping"
                  ? "ارسال رایگان"
                  : `${formatPrice(c.discount_value)} تومان`}{" "}
                • حداقل خرید: {formatPrice(c.min_order_amount)} ت
              </div>
              <div className="text-[10px] text-dk-muted mt-1">
                استفاده‌شده: {c.used_count} از {c.usage_limit}
              </div>
            </div>
            <button
              onClick={() => handleDelete(c.id)}
              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
              title="حذف"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 5. TELEGRAM & BALE BOTS ==================== */
export function AdminBotsTab({
  initialConfig,
  initialLogs,
  showToast,
  onSaved,
}: {
  initialConfig: Record<string, unknown>;
  initialLogs: BotLogItem[];
  showToast: (m: string) => void;
  onSaved: () => void;
}) {
  const [cfg, setCfg] = useState({
    telegram_enabled: Boolean(initialConfig?.telegram_enabled ?? true),
    telegram_bot_token: String(initialConfig?.telegram_bot_token ?? ""),
    telegram_admin_chat_id: String(initialConfig?.telegram_admin_chat_id ?? ""),
    bale_enabled: Boolean(initialConfig?.bale_enabled ?? true),
    bale_bot_token: String(initialConfig?.bale_bot_token ?? ""),
    bale_admin_chat_id: String(initialConfig?.bale_admin_chat_id ?? ""),
    notify_on_order: Boolean(initialConfig?.notify_on_order ?? true),
    notify_on_low_stock: Boolean(initialConfig?.notify_on_low_stock ?? true),
    notify_on_expiry: Boolean(initialConfig?.notify_on_expiry ?? true),
  });
  const [logs, setLogs] = useState<BotLogItem[]>(initialLogs);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [testingCmd, setTestingCmd] = useState<string | null>(null);

  const origin = typeof window !== "undefined" ? window.location.origin : "http://193.242.208.208:8510";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "bot_config", value: cfg }),
      });
      if (res.ok) {
        showToast("تنظیمات ربات تلگرام و بله ذخیره شد");
        onSaved();
      } else {
        const d = await res.json();
        showToast(d.error || "خطا در ذخیره تنظیمات ربات");
      }
    } finally {
      setSaving(false);
    }
  };

  const runCommand = async (command: string) => {
    setTestingCmd(command);
    try {
      const res = await fetch("/api/admin/bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ command }),
      });
      const d = await res.json();
      if (res.ok) {
        setPreview(d.replyText || "");
        setLogs(d.logs || []);
        showToast(`دستور ${command} روی ربات‌های تلگرام و بله اجرا شد`);
      } else {
        showToast(d.error || "خطا در اجرای دستور ربات");
      }
    } finally {
      setTestingCmd(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <form onSubmit={handleSave} className="lg:col-span-7 bg-white border border-dk-border rounded-2xl p-5 space-y-4 text-xs">
          <h1 className="text-base font-extrabold text-dk-main flex items-center gap-2">
            <Bot className="w-5 h-5 text-brand-primary" />
            تنظیمات ربات مدیریتی تلگرام و بله (Telegram &amp; Bale Bot)
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-blue-50/50 border border-blue-100">
            <div className="sm:col-span-2 font-extrabold text-blue-800">ربات تلگرام (BotFather)</div>
            <div>
              <label className="block font-bold mb-1">توکن ربات تلگرام</label>
              <input
                dir="ltr"
                value={cfg.telegram_bot_token}
                onChange={(e) => setCfg({ ...cfg, telegram_bot_token: e.target.value })}
                placeholder="123456:ABC-DEF..."
                className="w-full border border-dk-border rounded-xl px-3 py-2 bg-white text-left font-mono"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Chat ID مدیر در تلگرام</label>
              <input
                dir="ltr"
                value={cfg.telegram_admin_chat_id}
                onChange={(e) => setCfg({ ...cfg, telegram_admin_chat_id: e.target.value })}
                placeholder="109283746"
                className="w-full border border-dk-border rounded-xl px-3 py-2 bg-white text-left font-mono"
              />
            </div>
            <div className="sm:col-span-2 text-[11px] text-blue-700" dir="ltr">
              Webhook: <code>{origin}/api/bot/telegram</code>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-teal-50/60 border border-teal-100">
            <div className="sm:col-span-2 font-extrabold text-teal-800">ربات بله (tapi.bale.ai)</div>
            <div>
              <label className="block font-bold mb-1">توکن ربات بله</label>
              <input
                dir="ltr"
                value={cfg.bale_bot_token}
                onChange={(e) => setCfg({ ...cfg, bale_bot_token: e.target.value })}
                placeholder="Bale Bot Token..."
                className="w-full border border-dk-border rounded-xl px-3 py-2 bg-white text-left font-mono"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Chat ID مدیر در بله</label>
              <input
                dir="ltr"
                value={cfg.bale_admin_chat_id}
                onChange={(e) => setCfg({ ...cfg, bale_admin_chat_id: e.target.value })}
                placeholder="109283746"
                className="w-full border border-dk-border rounded-xl px-3 py-2 bg-white text-left font-mono"
              />
            </div>
            <div className="sm:col-span-2 text-[11px] text-teal-700" dir="ltr">
              Webhook: <code>{origin}/api/bot/bale</code>
            </div>
          </div>

          <button
            disabled={saving}
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-primary text-white font-bold hover:bg-brand-primaryDark"
          >
            <Save className="w-4 h-4" />
            {saving ? "در حال ذخیره..." : "ذخیره تنظیمات ربات‌ها"}
          </button>
        </form>

        {/* Interactive Bot Simulator */}
        <div className="lg:col-span-5 bg-white border border-dk-border rounded-2xl p-5 space-y-3 text-xs">
          <h2 className="font-extrabold text-sm text-dk-main">تست زنده دستورات مدیریتی ربات</h2>
          <p className="text-[11px] text-dk-muted">
            با کلیک روی هر دستور، گزارش زنده از دیتابیس ساخته شده و به تلگرام/بله ارسال (و در لاگ ثبت) می‌شود:
          </p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { cmd: "/stats", label: "📊 گزارش فروش امروز" },
              { cmd: "/orders", label: "📦 آخرین سفارش‌ها" },
              { cmd: "/lowstock", label: "⚠️ کسری موجودی انبار" },
              { cmd: "/expiry", label: "⏳ هشدار تاریخ انقضا" },
            ].map((b) => (
              <button
                key={b.cmd}
                disabled={testingCmd !== null}
                onClick={() => runCommand(b.cmd)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-dk-border hover:border-brand-primary hover:bg-brand-primary/5 font-bold text-dk-main"
              >
                <Send className="w-3.5 h-3.5 text-brand-primary" />
                {testingCmd === b.cmd ? "..." : b.label}
              </button>
            ))}
          </div>

          {preview && (
            <pre className="whitespace-pre-wrap font-sans bg-dk-bg border border-dk-borderLight rounded-xl p-3.5 text-xs leading-6 text-dk-main">
              {preview}
            </pre>
          )}
        </div>
      </div>

      {/* Live Bot & SMS Logs */}
      <div className="bg-white border border-dk-border rounded-2xl overflow-hidden">
        <div className="px-5 py-3 border-b border-dk-borderLight font-extrabold text-xs text-dk-main">
          گزارش ارسال‌های اخیر ربات تلگرام، بله و پیامک وضعیت سفارش
        </div>
        <div className="divide-y divide-dk-borderLight max-h-80 overflow-y-auto">
          {logs.map((l) => (
            <div key={l.id} className="px-5 py-2.5 flex items-start justify-between gap-3 text-xs">
              <div>
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-dk-surface text-dk-main ml-2">
                  {l.channel.toUpperCase()}
                </span>
                <span className="text-dk-body whitespace-pre-line">{l.message}</span>
              </div>
              <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                {l.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==================== 6. BRANDS MANAGER (POPULAR BRANDS) ==================== */
export function AdminBrandsTab({ showToast }: { showToast: (m: string) => void }) {
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name_fa: "",
    slug: "",
    logo_url: "",
    website_url: "",
    description_fa: "",
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/brands");
    if (res.ok) {
      const d = await res.json();
      setBrands(d.brands || []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setForm({ name_fa: "", slug: "", logo_url: "", website_url: "", description_fa: "" });
  };

  const startEdit = (b: AdminBrand) => {
    setEditingId(b.id);
    setForm({
      name_fa: b.name_fa || "",
      slug: b.slug || "",
      logo_url: b.logo_url || "",
      website_url: b.website_url || "",
      description_fa: b.description_fa || "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/brands", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingId ? { id: editingId, ...form } : form),
      });
      const d = await res.json();
      if (res.ok) {
        showToast(editingId ? `برند «${form.name_fa}» بروزرسانی شد` : `برند «${form.name_fa}» اضافه شد`);
        resetForm();
        load();
      } else {
        showToast(d.error || "خطا در ذخیره برند");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (b: AdminBrand) => {
    const res = await fetch(`/api/admin/brands?id=${b.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast(`برند «${b.name_fa}» حذف شد`);
      if (editingId === b.id) resetForm();
      load();
    } else {
      const d = await res.json();
      showToast(d.error || "خطا در حذف برند");
    }
  };

  const LOGO_PRESETS = [
    { label: "شکلات", url: "/images/stitch/prod_chocolate.jpg" },
    { label: "ظروف پلاستیکی", url: "/images/stitch/prod_containers.jpg" },
    { label: "قالب سیلیکونی", url: "/images/stitch/prod_molds.jpg" },
    { label: "ماسوره و ابزار", url: "/images/stitch/prod_nozzles.jpg" },
    { label: "آرد و مواد اولیه", url: "/images/stitch/prod_almond_flour.jpg" },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white border border-dk-border rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-base font-extrabold text-dk-main flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-primary" />
              مدیریت محبوب‌ترین برندها (صفحه اصلی و صفحه اختصاصی هر برند)
            </h1>
            <p className="text-xs text-dk-muted mt-0.5">
              هر برند در نوار «محبوب‌ترین برندها» در صفحه اصلی نمایش داده شده و صفحه اختصاصی <code className="font-mono">/brand/[slug]</code> به همراه محصولات آن برند را می‌سازد.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold px-3 py-1.5 rounded-xl bg-dk-surface text-dk-body hover:text-dk-main"
            >
              انصراف از ویرایش
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
          <div className="md:col-span-4">
            <label className="block font-bold text-dk-main mb-1">نام برند *</label>
            <input
              required
              value={form.name_fa}
              onChange={(e) => setForm({ ...form, name_fa: e.target.value })}
              placeholder="مثلاً: کارات (Carat)"
              className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none focus:border-brand-primary"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block font-bold text-dk-main mb-1">شناسه آدرس انگلیسی (Slug)</label>
            <input
              dir="ltr"
              disabled={editingId !== null}
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="مثلاً: carat (خالی = ساخت خودکار)"
              className="w-full border border-dk-border rounded-xl px-3 py-2 text-left font-mono outline-none focus:border-brand-primary disabled:bg-dk-bg"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block font-bold text-dk-main mb-1">لینک وب‌سایت یا کاتالوگ (اختیاری)</label>
            <input
              dir="ltr"
              value={form.website_url}
              onChange={(e) => setForm({ ...form, website_url: e.target.value })}
              placeholder="https://..."
              className="w-full border border-dk-border rounded-xl px-3 py-2 text-left font-mono outline-none focus:border-brand-primary"
            />
          </div>
          <div className="md:col-span-6">
            <label className="block font-bold text-dk-main mb-1">آدرس تصویر / لوگوی برند</label>
            <input
              dir="ltr"
              value={form.logo_url}
              onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
              placeholder="/images/stitch/prod_chocolate.jpg یا لینک مستقیم لوگو"
              className="w-full border border-dk-border rounded-xl px-3 py-2 text-left font-mono outline-none focus:border-brand-primary"
            />
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {LOGO_PRESETS.map((p) => (
                <button
                  key={p.url}
                  type="button"
                  onClick={() => setForm({ ...form, logo_url: p.url })}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-dk-surface text-dk-body hover:bg-brand-primary/10 hover:text-brand-primary"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <div className="md:col-span-6">
            <label className="block font-bold text-dk-main mb-1">توضیح کوتاه برند (نمایش در صفحه اختصاصی برند)</label>
            <textarea
              rows={2}
              value={form.description_fa}
              onChange={(e) => setForm({ ...form, description_fa: e.target.value })}
              placeholder="معرفی کیفیت، اصالت و محصولات اصلی این برند..."
              className="w-full border border-dk-border rounded-xl px-3 py-2 outline-none focus:border-brand-primary"
            />
          </div>
          <div className="md:col-span-12 flex items-center justify-end gap-2">
            <button
              disabled={saving}
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-primary text-white font-bold hover:bg-brand-primaryDark disabled:opacity-60"
            >
              {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {saving ? "در حال ذخیره..." : editingId ? "ذخیره تغییرات برند" : "افزودن برند جدید"}
            </button>
          </div>
        </form>
      </div>

      {/* Brands Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {brands.map((b) => (
          <div
            key={b.id}
            className="bg-white border border-dk-border rounded-2xl p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-16 h-16 rounded-xl bg-dk-bg border border-dk-borderLight overflow-hidden shrink-0 flex items-center justify-center">
                {b.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.logo_url} alt={b.name_fa} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-black text-brand-primary text-lg">{b.name_fa.slice(0, 2)}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-extrabold text-sm text-dk-main truncate">{b.name_fa}</div>
                <div className="text-[11px] font-mono text-dk-muted truncate" dir="ltr">
                  /brand/{b.slug}
                </div>
                {b.description_fa && (
                  <p className="text-[11px] text-dk-body line-clamp-2 mt-1 leading-5">
                    {b.description_fa}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-dk-borderLight text-xs">
              <a
                href={`/brand/${b.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-brand-primary hover:underline"
              >
                صفحه برند <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => startEdit(b)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-dk-surface text-dk-main font-bold hover:bg-dk-border/60"
                >
                  <Pencil className="w-3 h-3" /> ویرایش
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                  title="حذف برند"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== 7. SITE SETTINGS, PHONES, NESHAN/BALE & SECTION TOGGLES ==================== */
export function AdminSettingsTab({
  initialCompany,
  categories = [],
  showToast,
  onSaved,
}: {
  initialCompany: Record<string, unknown>;
  categories?: Array<{ id: number; slug: string; name_fa: string; parent_id: number | null }>;
  showToast: (m: string) => void;
  onSaved: () => void;
}) {
  const phonesInit = Array.isArray(initialCompany?.phones)
    ? (initialCompany.phones as string[]).join(" , ")
    : "041-35567788 , 021-55667788 , 09143125678";

  const [form, setForm] = useState({
    brand_fa: String(initialCompany?.brand_fa ?? "گسترش پلاستیک"),
    phonesText: phonesInit,
    sales_phone: String(initialCompany?.sales_phone ?? "09143125678"),
    support_hours_fa: String(initialCompany?.support_hours_fa ?? "شنبه تا پنجشنبه ساعت ۹ الی ۲۰"),
    address_fa: String(initialCompany?.address_fa ?? ""),
    neshan_lat: String(initialCompany?.neshan_lat ?? "38.0792"),
    neshan_lng: String(initialCompany?.neshan_lng ?? "46.2887"),
    neshan_url: String(initialCompany?.neshan_url ?? "https://nshn.ir/?lat=38.0792&lng=46.2887"),
    bale_channel_url: String(initialCompany?.bale_channel_url ?? "https://ble.ir/gostareshplastic"),
    second_language: String(initialCompany?.second_language ?? "tr"),
    announcement_enabled: Boolean(initialCompany?.announcement_enabled ?? false),
    announcement_link: String(initialCompany?.announcement_link ?? ""),
    announcement_fa: String(initialCompany?.announcement_fa ?? ""),
    announcement_tr: String(initialCompany?.announcement_tr ?? ""),
    announcement_en: String(initialCompany?.announcement_en ?? ""),
    amazing_section_enabled: Boolean(initialCompany?.amazing_section_enabled ?? true),
    amazing_source: String(initialCompany?.amazing_source ?? "discounted"),
    about_fa: String(initialCompany?.about_fa ?? ""),
    about_tr: String(initialCompany?.about_tr ?? ""),
    about_en: String(initialCompany?.about_en ?? ""),
    card_to_card_number: String(initialCompany?.card_to_card_number ?? "6037-9975-1234-5678"),
    card_to_card_owner: String(initialCompany?.card_to_card_owner ?? "مدیریت فروشگاه گسترش پلاستیک"),
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const phones = form.phonesText
        .split(/[,،\n]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const merged = {
        ...initialCompany,
        brand_fa: form.brand_fa,
        phones,
        sales_phone: form.sales_phone,
        support_hours_fa: form.support_hours_fa,
        address_fa: form.address_fa,
        neshan_lat: Number(form.neshan_lat) || 38.0792,
        neshan_lng: Number(form.neshan_lng) || 46.2887,
        neshan_url: form.neshan_url,
        bale_channel_url: form.bale_channel_url,
        second_language: form.second_language,
        announcement_enabled: form.announcement_enabled,
        announcement_link: form.announcement_link.trim(),
        announcement_fa: form.announcement_fa,
        announcement_tr: form.announcement_tr,
        announcement_en: form.announcement_en,
        amazing_section_enabled: form.amazing_section_enabled,
        amazing_source: form.amazing_source,
        about_fa: form.about_fa,
        about_tr: form.about_tr,
        about_en: form.about_en,
        card_to_card_number: form.card_to_card_number,
        card_to_card_owner: form.card_to_card_owner,
      };
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "company_info", value: merged }),
      });
      if (res.ok) {
        showToast("تنظیمات سایت، کنترل بخش‌های صفحه اصلی، شماره‌ها و نقشه ذخیره شد");
        onSaved();
      } else {
        const d = await res.json();
        showToast(d.error || "خطا در ذخیره تنظیمات");
      }
    } finally {
      setSaving(false);
    }
  };

  const parentCategories = categories.filter((c) => !c.parent_id);

  return (
    <form onSubmit={handleSave} className="bg-white border border-dk-border rounded-2xl p-5 space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dk-borderLight pb-3">
        <div>
          <h1 className="text-base font-extrabold text-dk-main flex items-center gap-2">
            <Settings className="w-5 h-5 text-brand-primary" />
            تنظیمات سایت، کنترل نوار اعلان و پیشنهاد شگفت‌انگیز
          </h1>
          <p className="text-dk-muted mt-0.5">
            هر تغییری در این بخش بلافاصله در هدر، صفحه اصلی، فوتر و دکمه شناور تماس اعمال می‌شود
          </p>
        </div>
        <button
          disabled={saving}
          type="submit"
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-primary text-white font-bold hover:bg-brand-primaryDark"
        >
          <CheckCircle2 className="w-4 h-4" />
          {saving ? "در حال ذخیره..." : "ذخیره تمام تنظیمات"}
        </button>
      </div>

      {/* Homepage & Header Visibility Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Announcement Bar Control */}
        <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="font-extrabold text-sm text-brand-espresso flex items-center gap-1.5">
              <Megaphone className="w-4 h-4 text-brand-primary" />
              نوار اعلان / جشنواره بالای سایت
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.announcement_enabled}
                onChange={(e) => setForm({ ...form, announcement_enabled: e.target.checked })}
                className="w-4 h-4 accent-brand-primary"
              />
              <span className={`font-extrabold ${form.announcement_enabled ? "text-emerald-700" : "text-dk-muted"}`}>
                {form.announcement_enabled ? "روشن (نمایش در هدر)" : "خاموش (مخفی)"}
              </span>
            </label>
          </div>
          <div>
            <label className="block font-bold text-dk-main mb-1">متن اطلاعیه بالای سایت (فارسی)</label>
            <input
              value={form.announcement_fa}
              onChange={(e) => setForm({ ...form, announcement_fa: e.target.value })}
              placeholder="مثلاً: جشنواره ویژه لوازم قنادی یلدا تا ۲۵٪ تخفیف!"
              className="w-full border border-dk-border rounded-xl px-3 py-2 bg-white"
            />
          </div>
          <div>
            <label className="block font-bold text-dk-main mb-1">لینک مقصد نوار اعلان (اختیاری — در صورت پر بودن قابل کلیک می‌شود)</label>
            <input
              dir="ltr"
              value={form.announcement_link}
              onChange={(e) => setForm({ ...form, announcement_link: e.target.value })}
              placeholder="/products?amazing=1 یا https://..."
              className="w-full border border-dk-border rounded-xl px-3 py-2 bg-white text-left font-mono"
            />
          </div>
        </div>

        {/* Amazing Offers Section Control */}
        <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="font-extrabold text-sm text-brand-espresso flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-brand-primary" />
              بخش «پیشنهاد شگفت‌انگیز» صفحه اصلی
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.amazing_section_enabled}
                onChange={(e) => setForm({ ...form, amazing_section_enabled: e.target.checked })}
                className="w-4 h-4 accent-brand-primary"
              />
              <span className={`font-extrabold ${form.amazing_section_enabled ? "text-emerald-700" : "text-dk-muted"}`}>
                {form.amazing_section_enabled ? "روشن (نمایش در صفحه اصلی)" : "خاموش (مخفی)"}
              </span>
            </label>
          </div>
          <div>
            <label className="block font-bold text-dk-main mb-1">منبع کالاهای شگفت‌انگیز</label>
            <select
              value={form.amazing_source}
              onChange={(e) => setForm({ ...form, amazing_source: e.target.value })}
              className="w-full border border-dk-border rounded-xl px-3 py-2 bg-white font-bold"
            >
              <option value="discounted">فقط کالاهای دارای تخفیف فعال (پیشنهادی)</option>
              <option value="amazing">فقط کالاهای تیک‌خورده «شگفت‌انگیز»</option>
              {parentCategories.map((c) => (
                <option key={c.id} value={c.slug}>
                  دسته‌بندی خاص: {c.name_fa}
                </option>
              ))}
            </select>
          </div>
          <p className="text-[11px] text-dk-muted leading-5">
            در حالت «فقط کالاهای دارای تخفیف فعال»، کالاهای با قیمت خط‌خورده به‌صورت خودکار با درصد تخفیف نمایش داده می‌شوند و هیچ کالای بدون تخفیفی وارد این نوار نمی‌شود.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block font-bold text-dk-main mb-1">شماره‌های تماس شرکت (جداشده با ویرگول — شماره اول روی دکمه شناور تماس)</label>
          <input
            dir="ltr"
            value={form.phonesText}
            onChange={(e) => setForm({ ...form, phonesText: e.target.value })}
            className="w-full border border-dk-border rounded-xl px-3 py-2 text-left font-mono"
          />
        </div>
        <div>
          <label className="block font-bold text-dk-main mb-1">زبان دوم پیش‌فرض فروشگاه</label>
          <select
            value={form.second_language}
            onChange={(e) => setForm({ ...form, second_language: e.target.value })}
            className="w-full border border-dk-border rounded-xl px-3 py-2 bg-white font-bold"
          >
            <option value="tr">ترکی (Türkçe) + فارسی</option>
            <option value="en">انگلیسی + فارسی</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block font-bold text-dk-main mb-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-brand-primary" /> نشانی دقیق مغازه گسترش پلاستیک
          </label>
          <input
            value={form.address_fa}
            onChange={(e) => setForm({ ...form, address_fa: e.target.value })}
            className="w-full border border-dk-border rounded-xl px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-bold text-dk-main mb-1">لینک مسیریاب نشان (Neshan)</label>
          <input
            dir="ltr"
            value={form.neshan_url}
            onChange={(e) => setForm({ ...form, neshan_url: e.target.value })}
            className="w-full border border-dk-border rounded-xl px-3 py-2 text-left font-mono"
          />
        </div>
        <div>
          <label className="block font-bold text-dk-main mb-1">لینک کانال / مغازه در بله (Bale)</label>
          <input
            dir="ltr"
            value={form.bale_channel_url}
            onChange={(e) => setForm({ ...form, bale_channel_url: e.target.value })}
            className="w-full border border-dk-border rounded-xl px-3 py-2 text-left font-mono"
          />
        </div>
        <div>
          <label className="block font-bold text-dk-main mb-1">شماره کارت جهت پرداخت کارت‌به‌کارت</label>
          <input
            dir="ltr"
            value={form.card_to_card_number}
            onChange={(e) => setForm({ ...form, card_to_card_number: e.target.value })}
            className="w-full border border-dk-border rounded-xl px-3 py-2 text-left font-mono"
          />
        </div>
        <div>
          <label className="block font-bold text-dk-main mb-1">به نام صاحب کارت</label>
          <input
            value={form.card_to_card_owner}
            onChange={(e) => setForm({ ...form, card_to_card_owner: e.target.value })}
            className="w-full border border-dk-border rounded-xl px-3 py-2"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block font-bold text-dk-main mb-1">توضیحات معرفی فروشگاه در سایت (فارسی)</label>
          <textarea
            rows={3}
            value={form.about_fa}
            onChange={(e) => setForm({ ...form, about_fa: e.target.value })}
            className="w-full border border-dk-border rounded-xl px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-bold text-dk-main mb-1">توضیحات معرفی فروشگاه (Türkçe)</label>
          <textarea
            rows={2}
            value={form.about_tr}
            onChange={(e) => setForm({ ...form, about_tr: e.target.value })}
            className="w-full border border-dk-border rounded-xl px-3 py-2"
          />
        </div>
        <div>
          <label className="block font-bold text-dk-main mb-1">توضیحات معرفی فروشگاه (English)</label>
          <textarea
            rows={2}
            value={form.about_en}
            onChange={(e) => setForm({ ...form, about_en: e.target.value })}
            className="w-full border border-dk-border rounded-xl px-3 py-2"
          />
        </div>
      </div>
    </form>
  );
}
