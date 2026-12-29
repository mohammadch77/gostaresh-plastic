"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  QrCode,
  Users,
  Handshake,
  Tag,
  Bot,
  Settings,
  LogOut,
  ExternalLink,
  Lock,
  Menu,
  X,
  RefreshCw,
} from "lucide-react";
import { AdminOverviewTab } from "@/components/admin/AdminOverviewTab";
import { AdminCatalogTab } from "@/components/admin/AdminCatalogTab";
import { AdminOrdersTab } from "@/components/admin/AdminOrdersTab";
import {
  AdminAffiliatesTab,
  AdminBotsTab,
  AdminBrandsTab,
  AdminCouponsTab,
  AdminCustomersTab,
  AdminQrTab,
  AdminSettingsTab,
} from "@/components/admin/AdminOpsTabs";
import { DashboardData, ROLE_LABELS } from "@/components/admin/AdminTypes";

const NAV_ITEMS = [
  { id: "overview", label: "پیشخوان و داشبورد BI", icon: LayoutDashboard },
  { id: "catalog", label: "کالاها و قیمت گروهی", icon: Package },
  { id: "brands", label: "محبوب‌ترین برندها", icon: Tag },
  { id: "orders", label: "سفارش‌ها و چاپ برچسب", icon: ShoppingBag },
  { id: "qr", label: "استودیوی کیوآرکد", icon: QrCode },
  { id: "customers", label: "رده‌بندی مشتریان و RBAC", icon: Users },
  { id: "affiliates", label: "همکاری در فروش", icon: Handshake },
  { id: "coupons", label: "کدهای تخفیف", icon: Tag },
  { id: "bots", label: "ربات تلگرام و بله", icon: Bot },
  { id: "settings", label: "تنظیمات و نمایش بخش‌ها", icon: Settings },
];

export default function AdminPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [settings, setSettings] = useState<Record<string, Record<string, unknown>>>({});
  const [categories, setCategories] = useState<
    Array<{ id: number; slug: string; name_fa: string; parent_id: number | null }>
  >([]);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Login form state
  const [phone, setPhone] = useState("09120000001");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAll = useCallback(async () => {
    setChecking(true);
    try {
      const dashRes = await fetch("/api/admin/dashboard");
      if (dashRes.status === 401 || dashRes.status === 403) {
        setDashboard(null);
        return;
      }
      if (dashRes.ok) {
        const dashJson = await dashRes.json();
        setDashboard(dashJson);
        const [setRes, bootRes] = await Promise.all([
          fetch("/api/admin/settings"),
          fetch("/api/bootstrap"),
        ]);
        if (setRes.ok) {
          const sj = await setRes.json();
          setSettings(sj.settings || {});
        }
        if (bootRes.ok) {
          const bj = await bootRes.json();
          setCategories(bj.categories || []);
        }
      }
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const d = await res.json();
      if (!res.ok) {
        setLoginError(d.error || "ورود ناموفق بود");
        return;
      }
      setPassword("");
      await loadAll();
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setDashboard(null);
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-dk-bg flex items-center justify-center text-sm text-dk-muted">
        در حال بررسی دسترسی پنل مدیریت گسترش پلاستیک...
      </div>
    );
  }

  /* ==================== SPLIT-SCREEN ADMIN LOGIN ==================== */
  if (!dashboard) {
    return (
      <div className="min-h-screen bg-dk-bg flex items-center justify-center p-4">
        <div className="max-w-4xl w-full bg-white border border-dk-border rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-sm">
          {/* Right Brand Side */}
          <div className="md:col-span-5 bg-gradient-to-br from-brand-espresso via-[#4E2813] to-brand-primaryDark text-white p-8 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-xl text-xs font-bold">
                <span className="w-2 h-2 rounded-full bg-amber-300" />
                پنل مدیریت و داشبورد BI
              </div>
              <h1 className="text-2xl font-black mt-5">گسترش پلاستیک</h1>
              <p className="text-xs text-white/80 leading-6 mt-2">
                سامانه یکپارچه مدیریت فروشگاه لوازم قنادی (الهام‌گرفته از مرکز فروشندگان دیجی‌کالا):
                ویرایش گروهی قیمت و موجودی ۱۰٬۰۰۰+ کالا، استودیوی کیوآرکد، ربات تلگرام و بله، رده‌بندی
                مشتریان و سیستم همکاری در فروش.
              </p>
            </div>
            <div className="mt-8 space-y-2 text-[11px] text-white/80 border-t border-white/15 pt-4">
              <div>مدیر کل: <span className="font-mono text-amber-200">09120000001</span></div>
              <div>انباردار: <span className="font-mono text-amber-200">09120000002</span></div>
              <div>اپراتور سفارش: <span className="font-mono text-amber-200">09120000003</span></div>
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-white font-bold mt-2 hover:underline"
              >
                بازگشت به صفحه اصلی فروشگاه <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Left Form Side */}
          <div className="md:col-span-7 p-8 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-6">
              <span className="w-10 h-10 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-lg font-extrabold text-dk-main">ورود به پنل مدیریت</h2>
                <p className="text-xs text-dk-muted">لطفاً شماره موبایل و رمز عبور مدیر یا کارمند را وارد کنید</p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-dk-main mb-1.5">شماره موبایل مدیریت</label>
                <input
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-dk-border rounded-xl px-3.5 py-2.5 text-left font-mono text-sm outline-none focus:border-brand-primary"
                />
              </div>
              <div>
                <label className="block font-bold text-dk-main mb-1.5">رمز عبور</label>
                <input
                  required
                  type="password"
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full border border-dk-border rounded-xl px-3.5 py-2.5 text-left font-mono text-sm outline-none focus:border-brand-primary"
                />
              </div>
              {loginError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-bold">
                  {loginError}
                </div>
              )}
              <button
                disabled={loggingIn}
                type="submit"
                className="w-full py-3 rounded-xl bg-brand-primary text-white font-extrabold text-sm hover:bg-brand-primaryDark disabled:opacity-60"
              >
                {loggingIn ? "در حال احراز هویت..." : "ورود به پیشخوان مدیریت"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  /* ==================== SELLER-CENTER LIGHT ADMIN WORKSPACE ==================== */
  const roleInfo = ROLE_LABELS[dashboard.admin.role] || {
    label: dashboard.admin.role,
    color: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="min-h-screen bg-dk-bg flex flex-col">
      {/* Top Admin Header */}
      <header className="no-print sticky top-0 z-30 bg-white border-b border-dk-border h-14 px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl hover:bg-dk-surface"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="bg-brand-primary text-white font-black text-xs px-2.5 py-1 rounded-lg">
            GP Admin
          </span>
          <span className="font-extrabold text-sm text-dk-main hidden sm:inline">
            مرکز مدیریت فروشگاه گسترش پلاستیک
          </span>
          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${roleInfo.color}`}>
            {roleInfo.label}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadAll}
            className="p-2 rounded-xl border border-dk-border hover:bg-dk-bg text-dk-body"
            title="بروزرسانی داده‌ها"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border border-dk-border hover:bg-dk-bg text-dk-main"
          >
            مشاهده فروشگاه <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100"
          >
            <LogOut className="w-3.5 h-3.5" /> خروج
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-5 left-5 z-50 bg-brand-espresso text-white text-xs font-bold px-4 py-3 rounded-xl shadow-lg border border-white/15">
          {toast}
        </div>
      )}

      {/* Body Grid */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Sidebar Rail */}
        <aside
          className={`no-print ${
            mobileOpen ? "fixed inset-y-14 right-0 z-30 block shadow-xl" : "hidden lg:block"
          } w-64 shrink-0 bg-white border-l border-dk-border p-3`}
        >
          <div className="p-3 mb-2 rounded-xl bg-dk-bg border border-dk-borderLight">
            <div className="text-xs font-extrabold text-dk-main">{dashboard.admin.full_name}</div>
            <div className="text-[11px] text-dk-muted font-mono mt-0.5">{dashboard.admin.phone}</div>
          </div>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                    active
                      ? "bg-brand-primary text-white shadow-sm"
                      : "text-dk-body hover:bg-dk-bg hover:text-dk-main"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-4 md:p-6 min-w-0">
          {activeTab === "overview" && (
            <AdminOverviewTab
              data={dashboard}
              onRefresh={loadAll}
              onNavigateTab={setActiveTab}
              showToast={showToast}
            />
          )}
          {activeTab === "catalog" && (
            <AdminCatalogTab categories={categories} showToast={showToast} onChanged={loadAll} />
          )}
          {activeTab === "brands" && <AdminBrandsTab showToast={showToast} />}
          {activeTab === "orders" && (
            <AdminOrdersTab showToast={showToast} onChanged={loadAll} />
          )}
          {activeTab === "qr" && <AdminQrTab showToast={showToast} />}
          {activeTab === "customers" && <AdminCustomersTab showToast={showToast} />}
          {activeTab === "affiliates" && <AdminAffiliatesTab showToast={showToast} />}
          {activeTab === "coupons" && <AdminCouponsTab showToast={showToast} />}
          {activeTab === "bots" && (
            <AdminBotsTab
              initialConfig={settings.bot_config || {}}
              initialLogs={dashboard.botLogs || []}
              showToast={showToast}
              onSaved={loadAll}
            />
          )}
          {activeTab === "settings" && (
            <AdminSettingsTab
              initialCompany={settings.company_info || {}}
              categories={categories}
              showToast={showToast}
              onSaved={loadAll}
            />
          )}
        </main>
      </div>
    </div>
  );
}
