"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Menu,
  Phone,
  MapPin,
  User,
  Globe,
  LogIn,
  X,
  Flame,
  Award,
  Handshake,
  ShieldCheck,
  Home,
  LayoutGrid,
  Truck,
  Percent,
  Store,
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatPrice, Lang, pickLang, TIER_META } from "@/lib/i18n";
import { getProductImage } from "@/lib/productImages";

interface QuickSearchItem {
  id: number;
  slug: string;
  title_fa: string;
  title_tr: string;
  title_en: string;
  emoji_visual: string;
  price: string;
  stock: number;
}

export function DigikalaHeader() {
  const {
    lang,
    setLang,
    t,
    user,
    cartCount,
    categories,
    company,
    loginOpen,
    setLoginOpen,
    refreshUser,
    showToast,
  } = useStore();
  const pathname = usePathname();
  const router = useRouter();

  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<QuickSearchItem[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);

  // Stitch OTP Login Modal State (Retail vs B2B Confectionery)
  const [authMode, setAuthMode] = useState<"retail" | "b2b">("retail");
  const [otpStep, setOtpStep] = useState<"phone" | "code">("phone");
  const [phoneInput, setPhoneInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpErr, setOtpErr] = useState("");

  useEffect(() => {
    const q = searchQ.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`/api/products?q=${encodeURIComponent(q)}&limit=6`)
        .then((r) => r.json())
        .then((d) => setSearchResults(d.items || []))
        .catch(() => {});
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQ]);

  if (pathname?.startsWith("/admin") || pathname?.startsWith("/login")) return null;

  const parents = categories.filter((c) => !c.parent_id);
  const primaryPhone = company?.phones?.[0] || "021-55678900";
  const announcement = company
    ? pickLang(company as unknown as Record<string, unknown>, "announcement", lang)
    : "ارسال فوری ۲ ساعته در تهران و کرج برای سفارش‌های بالای ۲ میلیون تومان";

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    router.push(`/products${searchQ.trim() ? `?q=${encodeURIComponent(searchQ.trim())}` : ""}`);
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpErr("");
    setOtpLoading(true);
    try {
      const r = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput }),
      });
      const d = await r.json();
      if (!r.ok) {
        setOtpErr(d.error || "خطا در ارسال کد");
      } else {
        setDemoCode(d.demoCode || "");
        setOtpStep("code");
      }
    } catch {
      setOtpErr("خطا در ارتباط با سرور");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpErr("");
    setOtpLoading(true);
    try {
      const r = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phoneInput, code: codeInput, fullName: nameInput }),
      });
      const d = await r.json();
      if (!r.ok) {
        setOtpErr(d.error || "کد نامعتبر است");
      } else {
        await refreshUser();
        setLoginOpen(false);
        setOtpStep("phone");
        setCodeInput("");
        showToast(`خوش آمدید ${d.user?.full_name || ""}`);
      }
    } catch {
      setOtpErr("خطا در تایید کد");
    } finally {
      setOtpLoading(false);
    }
  };

  const tierInfo = user ? TIER_META[user.customer_tier] || TIER_META.home : null;

  return (
    <>
      {/* Stitch Top Announcement Bar (Espresso Chocolate #3B1D0E) */}
      <div className="no-print bg-espresso-chocolate text-on-espresso-chocolate text-xs">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Truck className="w-4 h-4 text-saffron-caramel shrink-0" />
            <span className="font-semibold truncate">{announcement}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:gap-4 shrink-0">
            <a
              href={`tel:${primaryPhone.replace(/[^0-9+]/g, "")}`}
              className="inline-flex items-center gap-1.5 font-semibold hover:underline tabular-nums"
              dir="ltr"
            >
              <Phone className="w-3.5 h-3.5 text-saffron-caramel" />
              <span>{primaryPhone}</span>
            </a>

            <Link
              href="/wholesale"
              className="hidden sm:inline-flex items-center gap-1 bg-club-violet text-on-club-violet px-3 py-0.5 rounded-full font-bold text-[11px] hover:opacity-95"
            >
              باشگاه قنادان فعال است
            </Link>

            {/* Bilingual / Trilingual Switcher */}
            <div className="flex items-center gap-1 bg-white/10 rounded-md px-1.5 py-0.5">
              <Globe className="w-3 h-3 text-saffron-caramel" />
              {(["fa", "tr", "en"] as Lang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition ${
                    lang === l ? "bg-saffron-caramel text-on-saffron-caramel" : "text-white/80 hover:text-white"
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>

            <Link
              href="/admin"
              className="hidden md:inline-flex items-center gap-1 text-[11px] text-white/85 hover:text-white border border-white/20 rounded-md px-2 py-0.5"
            >
              <ShieldCheck className="w-3 h-3 text-saffron-caramel" />
              <span>{t("adminPanel")}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Stitch Sticky Dual-Row Digikala Header */}
      <header className="no-print sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        {/* Tier 1: Brand + Search + Auth + Cart */}
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 lg:gap-5 flex-1 min-w-0">
            {/* Stitch Brand Mark */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="w-10 h-10 rounded-lg bg-saffron-caramel text-on-saffron-caramel flex items-center justify-center font-extrabold text-base tracking-tight">
                GP
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-extrabold text-[15px] text-light-on-surface group-hover:text-light-primary transition-colors">
                  {t("brand")}
                </span>
                <span className="text-[11px] text-light-on-surface-variant hidden sm:inline">
                  سوپرمارکت آنلاین قنادی و بسته‌بندی
                </span>
              </div>
            </Link>

            {/* Stitch Searchbar (#F0F0F1) with Live Instant Dropdown */}
            <div className="relative flex-1 max-w-2xl">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center bg-light-surface-container rounded-lg px-3 py-2 gap-2 border border-transparent focus-within:border-light-outline-variant focus-within:bg-light-surface transition-colors"
              >
                <button type="submit" aria-label="جستجو" className="text-light-on-surface-variant flex items-center">
                  <Search className="w-5 h-5" />
                </button>
                <input
                  type="search"
                  value={searchQ}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="جستجو در میان ۱۰,۰۰۰+ کالا (شکلات کارات، ظرف جار، قالب سیلیکونی)..."
                  className="w-full bg-transparent border-0 outline-none text-sm text-light-on-surface placeholder:text-light-on-surface-variant"
                />
                {searchQ && (
                  <button
                    type="button"
                    onClick={() => setSearchQ("")}
                    className="text-light-outline hover:text-light-on-surface"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </form>

              {searchFocused && searchQ.trim().length >= 2 && (
                <div className="absolute top-full mt-1.5 inset-x-0 bg-light-surface border border-light-outline-variant rounded-xl shadow-xl overflow-hidden z-50">
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-xs text-light-on-surface-variant text-center">
                      نتیجه‌ای یافت نشد — کلید Enter را بزنید
                    </div>
                  ) : (
                    <div className="divide-y divide-light-outline-variant">
                      {searchResults.map((item) => (
                        <Link
                          key={item.id}
                          href={`/product/${item.slug}`}
                          className="flex items-center gap-3 p-2.5 hover:bg-light-surface-low transition"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getProductImage(item.slug, item.title_fa)}
                            alt={item.title_fa}
                            className="w-11 h-11 rounded-lg object-cover border border-light-outline-variant shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-light-on-surface truncate">
                              {pickLang(item as unknown as Record<string, unknown>, "title", lang)}
                            </div>
                            <div className="text-[11px] text-light-primary font-bold mt-0.5 tabular-nums">
                              {formatPrice(item.price)} {t("toman")}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Stitch Global Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <Link
                href="/account"
                className="inline-flex items-center gap-2 bg-light-surface border border-light-outline-variant text-light-on-surface px-3 py-2 rounded-lg hover:bg-light-surface-container transition-colors text-xs font-bold"
              >
                <Store className="w-4 h-4 text-club-violet" />
                <span className="hidden sm:inline max-w-[110px] truncate">{user.full_name || user.phone}</span>
                {tierInfo && (
                  <span className="hidden lg:inline px-2 py-0.5 rounded-full text-[10px] bg-violet-tint text-club-violet font-bold">
                    {lang === "fa" ? tierInfo.fa : tierInfo.en}
                  </span>
                )}
              </Link>
            ) : (
              <button
                onClick={() => setLoginOpen(true)}
                className="inline-flex items-center justify-center gap-2 bg-light-surface border border-light-outline-variant text-light-on-surface px-3.5 py-2 rounded-lg hover:bg-light-surface-container transition-colors text-xs sm:text-sm font-bold"
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">{t("loginRegister")}</span>
              </button>
            )}

            <Link
              href="/cart"
              aria-label="سبد خرید"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -left-2 inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full bg-saffron-caramel text-on-saffron-caramel text-[11px] font-extrabold tabular-nums">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Tier 2: Category MegaMenu & Quick Links */}
        <nav
          aria-label="منوی اصلی فروشگاه"
          className="hidden md:block border-t border-light-outline-variant bg-light-surface"
        >
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-2 flex items-center justify-between gap-4 text-[13px]">
            <div className="flex items-center gap-5">
              {/* MegaMenu Trigger */}
              <div
                className="relative"
                onMouseEnter={() => setMegaOpen(true)}
                onMouseLeave={() => setMegaOpen(false)}
              >
                <button
                  onClick={() => setMegaOpen((v) => !v)}
                  className="flex items-center gap-1.5 font-bold text-light-on-surface hover:text-light-primary transition-colors py-1"
                >
                  <Menu className="w-4 h-4" />
                  <span>{t("categories")}</span>
                </button>

                {megaOpen && (
                  <div className="absolute top-full right-0 w-[640px] max-w-[92vw] bg-light-surface border border-light-outline-variant rounded-xl shadow-xl p-5 grid grid-cols-2 lg:grid-cols-3 gap-4 z-50">
                    {parents.map((p) => {
                      const children = categories.filter((c) => c.parent_id === p.id);
                      return (
                        <div key={p.id} className="space-y-2">
                          <Link
                            href={`/products?category=${p.slug}`}
                            onClick={() => setMegaOpen(false)}
                            className="flex items-center gap-1.5 font-bold text-light-on-surface hover:text-light-primary text-xs pb-1.5 border-b border-light-outline-variant"
                          >
                            <span>{p.icon}</span>
                            <span>{pickLang(p as unknown as Record<string, unknown>, "name", lang)}</span>
                          </Link>
                          <ul className="space-y-1.5">
                            {children.map((ch) => (
                              <li key={ch.id}>
                                <Link
                                  href={`/products?category=${ch.slug}`}
                                  onClick={() => setMegaOpen(false)}
                                  className="text-xs text-light-on-surface-variant hover:text-light-primary block"
                                >
                                  {pickLang(ch as unknown as Record<string, unknown>, "name", lang)}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <span className="h-4 w-px bg-light-outline-variant" />

              <Link
                href="/products?amazing=1"
                className="flex items-center gap-1 text-light-on-surface-variant hover:text-light-primary font-medium transition-colors"
              >
                <Percent className="w-4 h-4 text-saffron-caramel" />
                <span>شگفت‌انگیزها</span>
              </Link>

              <Link
                href="/products?sort=bestseller"
                className="flex items-center gap-1 text-light-on-surface-variant hover:text-light-primary font-medium transition-colors"
              >
                <Flame className="w-4 h-4 text-light-tertiary" />
                <span>پرفروش‌ترین‌ها</span>
              </Link>

              <Link
                href="/wholesale"
                className={`flex items-center gap-1 font-bold transition-colors ${
                  pathname === "/wholesale"
                    ? "text-club-violet border-b-2 border-club-violet pb-0.5"
                    : "text-club-violet hover:underline"
                }`}
              >
                <Award className="w-4 h-4" />
                <span>باشگاه قنادان (عمده)</span>
              </Link>

              <Link
                href="/affiliate"
                className="flex items-center gap-1 text-light-on-surface-variant hover:text-light-primary font-medium transition-colors"
              >
                <Handshake className="w-4 h-4 text-light-tertiary" />
                <span>همکاری در فروش</span>
              </Link>

              <Link
                href="/contact"
                className="text-light-on-surface-variant hover:text-light-primary font-medium transition-colors"
              >
                تماس و نقشه نشان
              </Link>
            </div>

            <Link
              href="/contact"
              className="flex items-center gap-1 text-xs text-light-on-surface-variant hover:text-light-on-surface shrink-0"
            >
              <MapPin className="w-4 h-4 text-light-primary" />
              <span>ارسال به تهران، منطقه ۱۲ (بازار)</span>
            </Link>
          </div>
        </nav>
      </header>

      {/* Mobile Bottom Navigation Bar (Stitch Mobile _2/_5/_10/_12) */}
      <nav className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface border-t border-light-outline-variant h-14 grid grid-cols-5 text-[10px] font-bold">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 ${
            pathname === "/" ? "text-light-primary" : "text-light-on-surface-variant"
          }`}
        >
          <Home className="w-5 h-5" />
          <span>خانه</span>
        </Link>
        <Link
          href="/products"
          className={`flex flex-col items-center justify-center gap-0.5 ${
            pathname?.startsWith("/products") ? "text-light-primary" : "text-light-on-surface-variant"
          }`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span>دسته‌ها</span>
        </Link>
        <Link
          href="/wholesale"
          className={`flex flex-col items-center justify-center gap-0.5 ${
            pathname === "/wholesale" ? "text-club-violet" : "text-light-on-surface-variant"
          }`}
        >
          <Award className="w-5 h-5" />
          <span>باشگاه قنادان</span>
        </Link>
        <Link
          href="/cart"
          className={`relative flex flex-col items-center justify-center gap-0.5 ${
            pathname === "/cart" ? "text-light-primary" : "text-light-on-surface-variant"
          }`}
        >
          <ShoppingCart className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute top-1 left-4 bg-saffron-caramel text-on-saffron-caramel text-[9px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center font-extrabold">
              {cartCount}
            </span>
          )}
          <span>سبد خرید</span>
        </Link>
        <button
          onClick={() => (user ? router.push("/account") : setLoginOpen(true))}
          className={`flex flex-col items-center justify-center gap-0.5 ${
            pathname === "/account" ? "text-light-primary" : "text-light-on-surface-variant"
          }`}
        >
          <User className="w-5 h-5" />
          <span>حساب من</span>
        </button>
      </nav>

      {/* Stitch _13 Styled OTP Login Modal */}
      {loginOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
            <button
              onClick={() => setLoginOpen(false)}
              className="absolute top-4 left-4 text-light-outline hover:text-light-on-surface"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col items-center gap-2 text-center mb-5">
              <div className="w-12 h-12 rounded-xl bg-saffron-caramel text-on-saffron-caramel flex items-center justify-center font-extrabold text-xl">
                GP
              </div>
              <span className="font-extrabold text-lg text-light-on-surface">{t("brand")}</span>
            </div>

            {/* Retail vs B2B Account Type Switch (Exact Stitch _13) */}
            <div className="grid grid-cols-2 gap-1.5 bg-light-surface-low p-1 rounded-xl border border-light-outline-variant mb-5">
              <button
                type="button"
                onClick={() => setAuthMode("retail")}
                className={`py-2 rounded-lg text-xs font-bold transition ${
                  authMode === "retail"
                    ? "bg-light-surface text-light-on-surface border border-light-outline-variant shadow-xs"
                    : "text-light-on-surface-variant"
                }`}
              >
                خریدار عادی
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("b2b")}
                className={`py-2 rounded-lg text-xs font-bold transition ${
                  authMode === "b2b"
                    ? "bg-violet-tint text-club-violet border border-club-violet"
                    : "text-club-violet"
                }`}
              >
                قنادی / خرید عمده
              </button>
            </div>

            {otpStep === "phone" ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <h3 className="font-bold text-base text-light-on-surface">ورود | ثبت‌نام</h3>
                  <p className="text-xs text-light-on-surface-variant mt-1">
                    {authMode === "b2b"
                      ? "شماره موبایل مدیر خرید یا قنادی را برای ورود به باشگاه قنادان وارد کنید."
                      : "سلام! لطفا شماره موبایل خود را وارد کنید تا کد تایید ارسال شود."}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-light-on-surface mb-1.5">شماره موبایل</label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="09123456789"
                    className="w-full rounded-lg border border-light-outline-variant px-3.5 py-2.5 text-sm text-left font-mono outline-none focus:border-light-primary"
                  />
                </div>

                {otpErr && <p className="text-xs text-red-600 font-bold">{otpErr}</p>}

                <button
                  disabled={otpLoading}
                  className={`w-full py-3 rounded-lg font-bold text-sm text-white transition ${
                    authMode === "b2b" ? "bg-club-violet hover:opacity-95" : "bg-light-primary hover:opacity-95"
                  }`}
                >
                  {otpLoading ? "در حال ارسال کد..." : "ورود و دریافت کد تایید"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <h3 className="font-bold text-base text-light-on-surface">کد تایید ۵ رقمی را وارد کنید</h3>
                  <p className="text-xs text-light-on-surface-variant mt-1 tabular-nums">
                    کد به شماره {phoneInput} پیامک شد.
                  </p>
                </div>

                {demoCode && (
                  <div className="bg-saffron-tint border border-saffron-caramel/40 rounded-lg p-3 text-center">
                    <div className="text-[11px] text-light-on-surface-variant">کد پیامکی نسخه دمو:</div>
                    <div className="text-xl font-black tracking-[0.35em] text-light-primary mt-0.5">{demoCode}</div>
                  </div>
                )}

                <input
                  type="text"
                  dir="ltr"
                  maxLength={5}
                  required
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="12345"
                  className="w-full rounded-lg border border-light-outline-variant px-3 py-2.5 text-center tracking-[0.45em] font-black text-lg outline-none focus:border-light-primary"
                />

                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder={authMode === "b2b" ? "نام قنادی / کارگاه (اختیاری)" : "نام و نام خانوادگی (اختیاری)"}
                  className="w-full rounded-lg border border-light-outline-variant px-3 py-2 text-xs outline-none focus:border-light-primary"
                />

                {otpErr && <p className="text-xs text-red-600 font-bold">{otpErr}</p>}

                <div className="flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setOtpStep("phone")}
                    className="font-bold text-light-tertiary hover:underline"
                  >
                    ویرایش شماره موبایل
                  </button>
                  <Link
                    href="/login"
                    onClick={() => setLoginOpen(false)}
                    className="text-light-on-surface-variant hover:underline"
                  >
                    صفحه اختصاصی ورود
                  </Link>
                </div>

                <button
                  disabled={otpLoading}
                  className="w-full bg-light-primary hover:opacity-95 text-white py-3 rounded-lg font-bold text-sm"
                >
                  {otpLoading ? "در حال بررسی..." : "تایید و ورود به فروشگاه"}
                </button>
              </form>
            )}

            <p className="text-[11px] text-light-on-surface-variant text-center mt-4">
              ورود شما به معنای پذیرش شرایط و قوانین حریم خصوصی گسترش پلاستیک است.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
