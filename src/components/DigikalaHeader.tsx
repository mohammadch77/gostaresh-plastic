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
} from "lucide-react";
import { useStore } from "./StoreProvider";
import { formatPrice, Lang, pickLang, TIER_META } from "@/lib/i18n";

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

  const [megaOpen, setMegaOpen] = useState(false);
  const [activeParentId, setActiveParentId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState<QuickSearchItem[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  // OTP Modal state
  const [otpStep, setOtpStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [demoCodeHint, setDemoCodeHint] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");

  const parents = categories.filter((c) => !c.parent_id);
  const currentParentId = activeParentId || parents[0]?.id || null;
  const subCats = categories.filter((c) => c.parent_id === currentParentId);

  useEffect(() => {
    const q = searchTerm.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}&limit=6`);
        const data = await res.json();
        setSearchResults(data.items || []);
        setSearchOpen(true);
      } catch {}
    }, 220);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setOtpError("");
    setOtpLoading(true);
    try {
      const r = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const d = await r.json();
      if (!r.ok) {
        setOtpError(d.error || "خطا در ارسال کد");
      } else {
        setOtpStep("code");
        if (d.demoCode) setDemoCodeHint(d.demoCode);
      }
    } catch {
      setOtpError("خطای ارتباط با سرور");
    } finally {
      setOtpLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setOtpError("");
    setOtpLoading(true);
    try {
      const r = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otpCode, fullName }),
      });
      const d = await r.json();
      if (!r.ok) {
        setOtpError(d.error || "کد اشتباه است");
      } else {
        await refreshUser();
        setLoginOpen(false);
        setOtpStep("phone");
        setOtpCode("");
        setDemoCodeHint("");
        showToast(`خوش آمدید ${d.user?.full_name || ""}!`);
      }
    } catch {
      setOtpError("خطای ارتباط با سرور");
    } finally {
      setOtpLoading(false);
    }
  }

  const announcement =
    (company && (company[`announcement_${lang}` as keyof typeof company] as string)) ||
    "جشنواره تامین لوازم قنادی گسترش پلاستیک | ارسال فوری ۲ ساعته شهری | تا ۱۵٪ تخفیف پلکانی خرید کارتنی";

  const phones = company?.phones || ["021-55667788", "09123456789"];

  return (
    <>
      {/* Top Announcement + Direct Company Phone Strip */}
      <div className="no-print bg-gradient-to-l from-[#3B1D0E] via-[#663114] to-[#B85B0B] text-white text-[11px] md:text-xs py-1.5 px-3">
        <div className="max-w-[1336px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold truncate">{announcement}</span>
          <div className="flex items-center gap-3 shrink-0">
            {phones.slice(0, 2).map((ph) => (
              <a
                key={ph}
                href={`tel:${ph.replace(/[^0-9+]/g, "")}`}
                className="flex items-center gap-1 bg-white/15 hover:bg-white/25 px-2.5 py-0.5 rounded-full font-bold transition"
                dir="ltr"
              >
                <Phone className="w-3 h-3" />
                <span>{ph}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Digikala Exact Dual-Row Sticky Header */}
      <header className="no-print sticky top-0 z-50 bg-white border-b border-dk-border shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        {/* Row 1: Logo + Search + Lang + Auth + Cart */}
        <div className="max-w-[1336px] mx-auto px-3 md:px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 md:gap-5 flex-1 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <span className="bg-brand-primary text-white font-extrabold text-sm md:text-base px-2.5 py-1 rounded-lg">
                GP
              </span>
              <span className="font-extrabold text-base md:text-xl text-brand-primary tracking-tight">
                {t("brand")}
              </span>
            </Link>

            {/* Digikala #F0F0F1 Search Box */}
            <div className="relative flex-1 max-w-[580px]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSearchOpen(false);
                  router.push(`/products?q=${encodeURIComponent(searchTerm)}`);
                }}
                className="flex items-center gap-2 bg-dk-input rounded-lg px-3 py-2 border border-transparent focus-within:border-brand-primary focus-within:bg-white transition"
              >
                <Search className="w-4 h-4 text-dk-muted shrink-0" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => searchResults.length > 0 && setSearchOpen(true)}
                  placeholder={t("searchPlaceholder")}
                  className="bg-transparent w-full outline-none text-xs md:text-sm text-dk-main placeholder:text-dk-muted"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setSearchResults([]);
                      setSearchOpen(false);
                    }}
                    className="text-dk-muted hover:text-dk-high"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </form>

              {/* Live Instant Search Dropdown */}
              {searchOpen && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-dk-border rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-3 py-2 bg-dk-page text-[11px] font-bold text-dk-muted flex justify-between">
                    <span>نتایج جستجوی فوری</span>
                    <button onClick={() => setSearchOpen(false)} className="text-brand-primary">
                      بستن
                    </button>
                  </div>
                  <div className="divide-y divide-dk-borderLight">
                    {searchResults.map((item) => (
                      <Link
                        key={item.id}
                        href={`/product/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-dk-page transition"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-2xl shrink-0">{item.emoji_visual}</span>
                          <span className="text-xs md:text-sm font-bold text-dk-main truncate">
                            {pickLang(item as unknown as Record<string, unknown>, "title", lang)}
                          </span>
                        </div>
                        <span className="text-xs font-extrabold text-brand-primaryDark shrink-0">
                          {formatPrice(item.price, lang)} {t("toman")}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right/Left Actions: Bilingual Switcher + Auth + Cart */}
          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            {/* Bilingual Switcher (FA / TR / EN) */}
            <div className="hidden sm:flex items-center gap-1 bg-dk-input rounded-lg p-1 text-[11px] font-bold">
              <Globe className="w-3.5 h-3.5 text-dk-muted mx-1" />
              {(["fa", "tr", "en"] as Lang[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2 py-0.5 rounded-md transition ${
                    lang === l ? "bg-white text-brand-primary shadow-sm" : "text-dk-muted hover:text-dk-high"
                  }`}
                >
                  {l === "fa" ? "فارسی" : l === "tr" ? "TR" : "EN"}
                </button>
              ))}
            </div>

            {/* Auth Button */}
            {user ? (
              <Link
                href={user.role === "customer" ? "/account" : "/admin"}
                className="hidden md:flex items-center gap-1.5 border border-dk-border rounded-lg px-3 py-2 text-xs font-bold text-dk-high hover:bg-dk-page"
              >
                <User className="w-4 h-4 text-brand-primary" />
                <span className="max-w-[110px] truncate">{user.full_name || user.phone}</span>
                {user.role === "customer" && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-proSoft text-brand-pro">
                    {TIER_META[user.customer_tier]?.fa.split(" ")[1] || "عضو"}
                  </span>
                )}
              </Link>
            ) : (
              <button
                onClick={() => setLoginOpen(true)}
                className="hidden md:flex items-center gap-1.5 border border-dk-border rounded-lg px-3.5 py-2 text-xs font-bold text-dk-high hover:bg-dk-page transition"
              >
                <LogIn className="w-4 h-4" />
                <span>{t("loginRegister")}</span>
              </button>
            )}

            <span className="hidden md:inline-block w-px h-6 bg-dk-border" />

            {/* Cart Button */}
            <Link
              href="/cart"
              className="relative p-2 rounded-lg hover:bg-dk-page text-dk-high transition"
              aria-label={t("cart")}
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -bottom-0.5 -right-0.5 bg-brand-primary text-white text-[10px] font-extrabold min-w-[18px] h-[18px] px-1 rounded-md flex items-center justify-center">
                  {lang === "fa" ? cartCount.toLocaleString("fa-IR") : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Row 2: Digikala MegaMenu Trigger + Quick Navigation + Express Pill */}
        <div className="hidden md:block border-t border-dk-borderLight">
          <div className="max-w-[1336px] mx-auto px-4 py-2 flex items-center justify-between text-xs">
            <nav className="flex items-center gap-5">
              <button
                onClick={() => setMegaOpen((v) => !v)}
                onMouseEnter={() => setMegaOpen(true)}
                className="flex items-center gap-1.5 font-extrabold text-dk-high text-[13px] pl-4 border-l border-dk-border hover:text-brand-primary transition"
              >
                <Menu className="w-4 h-4" />
                <span>{t("categories")}</span>
              </button>

              <Link
                href="/products?amazing=1"
                className="flex items-center gap-1 text-dk-muted hover:text-brand-primary font-semibold transition"
              >
                <Flame className="w-3.5 h-3.5 text-brand-primary" />
                <span>{t("amazing")}</span>
              </Link>
              <Link
                href="/products?sort=bestseller"
                className="flex items-center gap-1 text-dk-muted hover:text-brand-primary font-semibold transition"
              >
                <Award className="w-3.5 h-3.5 text-brand-fresh" />
                <span>{t("bestsellers")}</span>
              </Link>
              <Link
                href="/products?wholesale=1"
                className="flex items-center gap-1 text-brand-pro hover:opacity-80 font-bold transition"
              >
                <span>🟣 {t("proClub")}</span>
              </Link>
              <Link
                href="/affiliate"
                className="flex items-center gap-1 text-dk-muted hover:text-brand-primary font-semibold transition"
              >
                <Handshake className="w-3.5 h-3.5" />
                <span>{t("affiliate")}</span>
              </Link>
              <Link
                href="/contact"
                className="flex items-center gap-1 text-dk-muted hover:text-brand-primary font-semibold transition"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t("contactLocation")}</span>
              </Link>
              <Link
                href="/admin"
                className="flex items-center gap-1 text-dk-body hover:text-brand-primary font-bold transition"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-brand-fresh" />
                <span>{t("adminPanel")}</span>
              </Link>
            </nav>

            <Link
              href="/contact"
              className="flex items-center gap-1.5 bg-brand-primarySoft text-brand-primaryDark px-3 py-1 rounded-full font-bold text-[11.5px]"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{t("expressActive")}</span>
            </Link>
          </div>
        </div>

        {/* Interactive Digikala Multi-Column MegaMenu Dropdown */}
        {megaOpen && (
          <div
            onMouseLeave={() => setMegaOpen(false)}
            className="hidden md:block absolute top-full left-0 right-0 bg-white border-b border-dk-border shadow-2xl z-50"
          >
            <div className="max-w-[1200px] mx-auto grid grid-cols-[250px_1fr] min-h-[290px]">
              <div className="bg-dk-buybox border-l border-dk-border py-2">
                {parents.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products?category=${p.slug}`}
                    onMouseEnter={() => setActiveParentId(p.id)}
                    onClick={() => setMegaOpen(false)}
                    className={`flex items-center gap-2.5 px-4 py-3 text-xs font-bold transition ${
                      currentParentId === p.id
                        ? "bg-white text-brand-primary border-r-2 border-brand-primary"
                        : "text-dk-body hover:bg-white/70"
                    }`}
                  >
                    <span className="text-base">{p.icon}</span>
                    <span>{pickLang(p as unknown as Record<string, unknown>, "name", lang)}</span>
                  </Link>
                ))}
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-dk-borderLight">
                  <span className="font-extrabold text-sm text-dk-high">
                    {pickLang(
                      (parents.find((x) => x.id === currentParentId) || {}) as Record<string, unknown>,
                      "name",
                      lang
                    )}
                  </span>
                  <Link
                    href={`/products?category=${parents.find((x) => x.id === currentParentId)?.slug || "all"}`}
                    onClick={() => setMegaOpen(false)}
                    className="text-xs font-bold text-brand-fresh"
                  >
                    {t("viewAll")} ←
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {subCats.map((sc) => (
                    <Link
                      key={sc.id}
                      href={`/products?category=${sc.slug}`}
                      onClick={() => setMegaOpen(false)}
                      className="flex items-center gap-2.5 p-3 rounded-xl border border-dk-borderLight hover:border-brand-primary hover:bg-brand-primarySoft/40 transition"
                    >
                      <span className="text-2xl">{sc.icon}</span>
                      <span className="text-xs font-bold text-dk-main">
                        {pickLang(sc as unknown as Record<string, unknown>, "name", lang)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Digikala 4-Tab Bottom Navigation Bar */}
      <nav className="no-print md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-dk-border grid grid-cols-4 py-1.5 text-[10.5px] font-bold text-dk-muted shadow-[0_-2px_10px_rgba(0,0,0,0.06)]">
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 ${pathname === "/" ? "text-brand-primary" : ""}`}
        >
          <Home className="w-5 h-5" />
          <span>{t("home")}</span>
        </Link>
        <Link
          href="/products"
          className={`flex flex-col items-center gap-0.5 ${pathname === "/products" ? "text-brand-primary" : ""}`}
        >
          <LayoutGrid className="w-5 h-5" />
          <span>{t("categories")}</span>
        </Link>
        <Link
          href="/cart"
          className={`flex flex-col items-center gap-0.5 relative ${pathname === "/cart" ? "text-brand-primary" : ""}`}
        >
          <ShoppingCart className="w-5 h-5" />
          <span>
            {t("cart")} {cartCount > 0 ? `(${cartCount})` : ""}
          </span>
        </Link>
        <button
          onClick={() => (user ? router.push(user.role === "customer" ? "/account" : "/admin") : setLoginOpen(true))}
          className={`flex flex-col items-center gap-0.5 ${pathname === "/account" ? "text-brand-primary" : ""}`}
        >
          <User className="w-5 h-5" />
          <span>{user ? t("myAccount") : "ورود"}</span>
        </button>
      </nav>

      {/* SMS OTP Login Modal */}
      {loginOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-dk-border w-full max-w-md p-6 shadow-2xl relative">
            <button
              onClick={() => setLoginOpen(false)}
              className="absolute top-4 left-4 text-dk-muted hover:text-dk-high"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center mb-5">
              <span className="inline-block bg-brand-primary text-white font-extrabold px-3 py-1 rounded-lg mb-2">
                گسترش پلاستیک
              </span>
              <h3 className="text-lg font-extrabold text-dk-high">عضویت و ورود سریع با پیامک (OTP)</h3>
              <p className="text-xs text-dk-muted mt-1">
                بدون نیاز به رمز عبور، فقط شماره موبایل خود را وارد کنید
              </p>
            </div>

            {otpError && (
              <div className="mb-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {otpError}
              </div>
            )}

            {otpStep === "phone" ? (
              <form onSubmit={handleRequestOtp} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-dk-body mb-1">شماره موبایل</label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09123456789"
                    className="w-full border border-dk-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-dk-body mb-1">
                    نام و نام خانوادگی (برای کاربران جدید)
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: کارگاه قنادی وانیلا"
                    className="w-full border border-dk-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-brand-primary"
                  />
                </div>
                <button
                  type="submit"
                  disabled={otpLoading}
                  className="w-full bg-brand-primary hover:bg-brand-primaryDark text-white font-extrabold py-3 rounded-lg text-sm transition"
                >
                  {otpLoading ? "در حال ارسال پیامک..." : "دریافت کد تایید پیامکی"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                {demoCodeHint && (
                  <div className="p-3 rounded-lg bg-brand-freshSoft border border-teal-200 text-brand-fresh text-xs font-bold text-center">
                    کد پیامک آزمایشی ارسال‌شده برای {phone}:{" "}
                    <span className="text-base font-extrabold tracking-widest mx-1" dir="ltr">
                      {demoCodeHint}
                    </span>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-dk-body mb-1">کد ۵ رقمی پیامک‌شده</label>
                  <input
                    type="text"
                    dir="ltr"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="12345"
                    className="w-full border border-dk-border rounded-lg px-3 py-2.5 text-center text-lg font-extrabold tracking-widest outline-none focus:border-brand-primary"
                  />
                </div>
                <button
                  type="submit"
                  disabled={otpLoading}
                  className="w-full bg-brand-primary hover:bg-brand-primaryDark text-white font-extrabold py-3 rounded-lg text-sm transition"
                >
                  {otpLoading ? "در حال تایید..." : "تایید و ورود به فروشگاه"}
                </button>
                <button
                  type="button"
                  onClick={() => setOtpStep("phone")}
                  className="w-full text-xs text-dk-muted hover:text-dk-high py-1"
                >
                  اصلاح شماره موبایل
                </button>
              </form>
            )}

            <div className="mt-4 pt-3 border-t border-dk-borderLight text-center">
              <Link
                href="/admin"
                onClick={() => setLoginOpen(false)}
                className="text-xs font-bold text-brand-fresh hover:underline"
              >
                ورود مدیران و کارکنان فروشگاه ←
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
