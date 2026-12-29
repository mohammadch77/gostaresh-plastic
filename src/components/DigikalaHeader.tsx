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
  Handshake,
  Home,
  LayoutGrid,
  Percent,
  Store,
  ChevronLeft,
  ArrowLeft,
  Cookie,
  Sparkles,
  Package,
  Cake,
  Utensils,
  Zap,
  ChevronDown,
} from "lucide-react";
import { TABRIZ_EXPRESS_CITIES, useStore } from "./StoreProvider";
import { formatPrice, Lang, pickLang, TIER_META } from "@/lib/i18n";
import { getProductImage, STITCH_IMAGES } from "@/lib/productImages";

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

const ALL_CITIES = [
  { name: "تبریز", province: "آذربایجان شرقی", fast: true },
  { name: "سهند", province: "آذربایجان شرقی", fast: true },
  { name: "آذرشهر", province: "آذربایجان شرقی", fast: true },
  { name: "مرند", province: "آذربایجان شرقی", fast: true },
  { name: "مراغه", province: "آذربایجان شرقی", fast: true },
  { name: "اردبیل", province: "اردبیل", fast: true },
  { name: "ارومیه", province: "آذربایجان غربی", fast: true },
  { name: "تهران", province: "تهران", fast: false },
  { name: "کرج", province: "البرز", fast: false },
  { name: "اصفهان", province: "اصفهان", fast: false },
  { name: "مشهد", province: "خراسان رضوی", fast: false },
  { name: "شیراز", province: "فارس", fast: false },
  { name: "رشت", province: "گیلان", fast: false },
  { name: "زنجان", province: "زنجان", fast: false },
];

const MEGAMENU_DATA = [
  {
    key: "raw",
    label: "مواد اولیه قنادی",
    slug: "raw-ingredients",
    icon: Cookie,
    title: "همه محصولات مواد اولیه قنادی",
    featured: {
      title: "شکلات تلخ ۷۰٪ کارات (۲.۵ کیلویی)",
      price: "۴۸۵,۰۰۰ تومان",
      img: STITCH_IMAGES.chocolate,
      href: "/products?category=raw-ingredients",
    },
    groups: [
      {
        heading: "آرد و مغزیجات",
        items: ["آرد بادام ماکارون", "پودر پسته و فندق", "آرد سه‌صفر قنادی", "شکر قهوه‌ای و پودر قند"],
      },
      {
        heading: "رنگ و اسانس",
        items: ["رنگ ژله‌ای خوراکی", "رنگ پودری شکلات", "اسانس وانیل و هل", "بهبوددهنده و ژلاتین"],
      },
      {
        heading: "فیلینگ و کرم",
        items: ["کرمفیل وانیلی و شیری", "ژله بریلو و سس فرانسوی", "فوندانت و خمیر مارزیپان", "خامه قنادی منجمد"],
      },
    ],
  },
  {
    key: "chocolate",
    label: "شکلات، کاکائو و خامه",
    slug: "chocolate-cocoa",
    icon: Sparkles,
    title: "همه محصولات شکلات، کاکائو و خامه",
    featured: {
      title: "پودر کاکائو تیره آلکالایز هلندی",
      price: "۴۱۰,۰۰۰ تومان",
      img: STITCH_IMAGES.chocolate,
      href: "/products?category=chocolate-cocoa",
    },
    groups: [
      {
        heading: "شکلات تخته و سکه‌ای",
        items: ["شکلات تلخ ۷۰٪ کارات", "شکلات شیری و سفید بلژیکی", "شکلات چیپسی نسوز", "کره کاکائو خالص"],
      },
      {
        heading: "پودر کاکائو",
        items: ["کاکائو هلندی بنسروپ", "کاکائو آلکالایز دارک", "کاکائو طبیعی ترکیه", "پودر هات‌چاکلت کارگاهی"],
      },
      {
        heading: "خامه و گاناش",
        items: ["خامه قنادی کولهاس", "خامه منجمد کارگاهی", "گاناش آماده شکلاتی", "سس براق فرانسوی"],
      },
    ],
  },
  {
    key: "packaging",
    label: "ظروف فودگرید و بسته‌بندی",
    slug: "plastic-packaging",
    icon: Package,
    title: "همه محصولات ظروف فودگرید و بسته‌بندی",
    featured: {
      title: "ظرف جار دسر شفاف ۲۵۰ میل (۵۰ عددی)",
      price: "۲۹۵,۰۰۰ تومان",
      img: STITCH_IMAGES.containers,
      href: "/products?category=plastic-packaging",
    },
    groups: [
      {
        heading: "ظروف کریستالی و جار",
        items: ["ظرف جار دسر ۲۵۰ سی‌سی", "ظرف کریستالی کیک گنبدی", "ظرف تک‌نفره چیزکیک", "لیوان شات دسر پلاستیکی"],
      },
      {
        heading: "جعبه و زیرکیکی",
        items: ["جعبه کیک شفاف طلق‌دار", "جعبه شیرینی و ماکارون", "زیرکیکی طلایی و سفید", "جعبه کاپ‌کیک ۶ و ۱۲ عددی"],
      },
      {
        heading: "لوازم بسته‌بندی",
        items: ["سلفون و کیسه زیپ‌کیپ", "روبان و لیبل قنادی", "کاغذ روغنی و کپسول مافین", "بسته‌بندی کارتنی عمده"],
      },
    ],
  },
  {
    key: "molds",
    label: "قالب پخت و ابزار دکوراتیو",
    slug: "baking-molds",
    icon: Cake,
    title: "همه محصولات قالب پخت و ابزار دکوراتیو",
    featured: {
      title: "قالب سیلیکونی موس‌کیک ۶ خانه فرانسوی",
      price: "۳۴۰,۰۰۰ تومان",
      img: STITCH_IMAGES.molds,
      href: "/products?category=baking-molds",
    },
    groups: [
      {
        heading: "قالب‌های سیلیکونی",
        items: ["قالب موس‌کیک فرانسوی", "قالب شکلات و بن‌بن", "قالب کاپ‌کیک و مافین", "قالب حروف و اعداد"],
      },
      {
        heading: "قالب فلزی و کمربندی",
        items: ["قالب کمربندی گالوانیزه", "قالب تارت کف‌جدا", "رینگ استیل کیک‌پزی", "سینی رولت و شیرینی"],
      },
      {
        heading: "دکوراتیو و تم تولد",
        items: ["تاپر کیک پلکسی", "شمع عددی و وارمر", "کاتر فشاری فوندانت", "استنسیل و مهر بیسکویت"],
      },
    ],
  },
  {
    key: "tools",
    label: "تجهیزات کارگاهی و همزن",
    slug: "decorating-tools",
    icon: Utensils,
    title: "همه محصولات تجهیزات کارگاهی و همزن",
    featured: {
      title: "ست ۲۴ عددی ماسوره استیل + قیف سیلیکونی",
      price: "۲۶۵,۰۰۰ تومان",
      img: STITCH_IMAGES.nozzles,
      href: "/products?category=decorating-tools",
    },
    groups: [
      {
        heading: "ابزار خامه‌کشی",
        items: ["صفحه گردان آلومینیومی", "ست ماسوره استیل بدون درز", "پالت زاویه‌دار و کاردک", "قیف یک‌بارمصرف و سیلیکونی"],
      },
      {
        heading: "اندازه‌گیری و کنترل",
        items: ["ترازوی دیجیتال دقیق", "دماسنج شکلات و فر", "پیمانه و قاشق اندازه‌گیری", "الک تمام استیل"],
      },
      {
        heading: "ابزار کارگاهی",
        items: ["تور خنک‌کننده کیک", "مت سیلیکونی ماکارون", "وردنه استیل و فوندانت", "ارّه برش لایه کیک"],
      },
    ],
  },
];

export function DigikalaHeader() {
  const {
    lang,
    setLang,
    t,
    user,
    cartCount,
    company,
    selectedCity,
    setSelectedCity,
    cityModalOpen,
    setCityModalOpen,
    isTabrizExpressCity,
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
  const [activeCatKey, setActiveCatKey] = useState("raw");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [callDrawerOpen, setCallDrawerOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");

  // OTP Login Modal State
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

  const phones = company?.phones || ["021-55678900", "09123456789"];
  const primaryPhone = phones[0] || "021-55678900";
  const showAnnouncement = Boolean(company?.announcement_enabled);
  const announcementText = company
    ? pickLang(company as unknown as Record<string, unknown>, "announcement", lang)
    : "";
  const announcementLink = company?.announcement_link || "";
  const activeMega = MEGAMENU_DATA.find((m) => m.key === activeCatKey) || MEGAMENU_DATA[0];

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
  const filteredCities = ALL_CITIES.filter(
    (c) => c.name.includes(citySearch.trim()) || c.province.includes(citySearch.trim())
  );

  const langFlag = lang === "tr" ? "🇹🇷" : "🇮🇷";

  return (
    <>
      {/* Optional Admin-Controlled Top Announcement Bar (OFF by default — controlled in /admin) */}
      {showAnnouncement && announcementText && (
        <div className="no-print bg-espresso-chocolate text-on-espresso-chocolate text-xs">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-2 flex items-center justify-center text-center">
            {announcementLink ? (
              <Link href={announcementLink} className="font-bold hover:underline">
                {announcementText}
              </Link>
            ) : (
              <span className="font-bold">{announcementText}</span>
            )}
          </div>
        </div>
      )}

      {/* Clean Digikala-Style Sticky Dual-Row Header (NO Admin button, NO top phone clutter) */}
      <header
        className="no-print sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
        onMouseLeave={() => {
          setMegaOpen(false);
          setLangMenuOpen(false);
        }}
      >
        {/* Tier 1: Brand + Search + Globe Language Dropdown + Auth + Cart */}
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-2.5 flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3.5 lg:gap-5 flex-1 min-w-0">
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

            {/* Digikala #F0F0F1 Searchbar */}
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

          {/* Right/Left Actions: Globe Language Dropdown + Login + Cart */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Compact Globe + Flag Language Dropdown (Hover or Click -> فارسی / ترکی) */}
            <div
              className="relative"
              onMouseEnter={() => setLangMenuOpen(true)}
              onMouseLeave={() => setLangMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setLangMenuOpen((v) => !v)}
                aria-label="تغییر زبان"
                className="inline-flex items-center justify-center gap-1 h-10 px-2.5 rounded-lg bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors text-xs font-bold"
              >
                <Globe className="w-4 h-4 text-light-primary" />
                <span className="text-sm leading-none">{langFlag}</span>
                <ChevronDown className="w-3 h-3 text-light-on-surface-variant hidden sm:inline" />
              </button>

              {langMenuOpen && (
                <div className="absolute left-0 top-full pt-1.5 z-50 w-36">
                  <div className="bg-light-surface border border-light-outline-variant rounded-xl shadow-lg p-1.5 flex flex-col gap-1 text-xs">
                    {(
                      [
                        { id: "fa" as Lang, flag: "🇮🇷", label: "فارسی" },
                        { id: "tr" as Lang, flag: "🇹🇷", label: "ترکی (Türkçe)" },
                      ]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setLang(opt.id);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg font-bold transition ${
                          lang === opt.id
                            ? "bg-saffron-tint text-light-primary"
                            : "text-light-on-surface hover:bg-light-surface-low"
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="text-sm">{opt.flag}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {user ? (
              <Link
                href="/account"
                className="inline-flex items-center gap-2 bg-light-surface border border-light-outline-variant text-light-on-surface px-3 py-2 rounded-lg hover:bg-light-surface-container transition-colors text-xs font-bold h-10"
              >
                <Store className="w-4 h-4 text-light-primary" />
                <span className="hidden sm:inline max-w-[100px] truncate">{user.full_name || user.phone}</span>
                {tierInfo && (
                  <span className="hidden lg:inline px-2 py-0.5 rounded-full text-[10px] bg-saffron-tint text-light-primary font-bold">
                    {lang === "fa" ? tierInfo.fa : tierInfo.en}
                  </span>
                )}
              </Link>
            ) : (
              <button
                onClick={() => setLoginOpen(true)}
                className="inline-flex items-center justify-center gap-2 bg-light-surface border border-light-outline-variant text-light-on-surface px-3.5 h-10 rounded-lg hover:bg-light-surface-container transition-colors text-xs sm:text-sm font-bold"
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

        {/* Tier 2: MegaMenu + Quick Links + Interactive City Selector */}
        <nav aria-label="منوی اصلی فروشگاه" className="hidden md:block relative border-t border-light-outline-variant bg-light-surface">
          <div className="max-w-7xl mx-auto px-4 lg:px-6 py-2 flex items-center justify-between gap-4 text-[13px]">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen((v) => !v)}
                aria-expanded={megaOpen}
                className={`flex items-center gap-1.5 font-bold py-1 transition-colors ${
                  megaOpen
                    ? "text-light-primary border-b-2 border-light-primary"
                    : "text-light-on-surface hover:text-light-primary"
                }`}
              >
                <Menu className="w-4 h-4" />
                <span>دسته‌بندی کالاها</span>
              </button>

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
                href="/affiliate"
                className={`flex items-center gap-1 transition-colors py-1 ${
                  pathname === "/affiliate"
                    ? "font-extrabold text-light-primary border-b-2 border-light-primary"
                    : "font-bold text-light-primary hover:underline"
                }`}
              >
                <Handshake className="w-4 h-4" />
                <span>همکاری در فروش</span>
              </Link>

              <Link
                href="/about"
                className={`transition-colors py-1 ${
                  pathname === "/about"
                    ? "font-extrabold text-light-primary border-b-2 border-light-primary"
                    : "text-light-on-surface-variant hover:text-light-primary font-medium"
                }`}
              >
                درباره ما
              </Link>

              <Link
                href="/contact"
                className={`transition-colors py-1 ${
                  pathname === "/contact"
                    ? "font-extrabold text-light-primary border-b-2 border-light-primary"
                    : "text-light-on-surface-variant hover:text-light-primary font-medium"
                }`}
              >
                تماس با ما
              </Link>
            </div>

            {/* Interactive City / Address Picker (Highlights Tabriz 3-Hour Express!) */}
            <button
              type="button"
              onClick={() => setCityModalOpen(true)}
              className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-colors shrink-0 font-bold ${
                isTabrizExpressCity
                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                  : "bg-light-surface-low text-light-on-surface-variant hover:text-light-on-surface border border-light-outline-variant"
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-light-primary" />
              <span>
                {selectedCity
                  ? `ارسال به ${selectedCity}${isTabrizExpressCity ? " (تحویل ۳ ساعته)" : ""}`
                  : "انتخاب شهر و آدرس"}
              </span>
            </button>
          </div>

          {/* Full-Width Interactive 3-Column Digikala MegaMenu */}
          {megaOpen && (
            <div className="absolute right-0 left-0 top-full bg-light-surface border-t border-b border-light-outline-variant shadow-xl z-50">
              <div className="max-w-7xl mx-auto px-4 lg:px-6 py-4">
                <div className="bg-light-surface border border-light-outline-variant rounded-xl overflow-hidden grid grid-cols-12">
                  <aside className="col-span-3 bg-light-surface-low border-l border-light-outline-variant p-3 flex flex-col gap-1">
                    {MEGAMENU_DATA.map((cat) => {
                      const Icon = cat.icon;
                      const active = cat.key === activeMega.key;
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onMouseEnter={() => setActiveCatKey(cat.key)}
                          onClick={() => {
                            setMegaOpen(false);
                            router.push(`/products?category=${cat.slug}`);
                          }}
                          className={`flex items-center justify-between p-2.5 rounded-lg text-xs transition ${
                            active
                              ? "bg-light-surface text-light-primary border border-light-outline-variant font-extrabold"
                              : "text-light-on-surface hover:bg-light-surface font-medium"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Icon className={`w-4 h-4 ${active ? "text-light-primary" : "text-light-on-surface-variant"}`} />
                            <span>{cat.label}</span>
                          </span>
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                      );
                    })}

                    <div className="border-t border-light-outline-variant mt-2 pt-2.5">
                      <Link
                        href="/affiliate"
                        onClick={() => setMegaOpen(false)}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-saffron-tint text-light-primary font-bold text-xs hover:opacity-90"
                      >
                        <span className="flex items-center gap-2">
                          <Handshake className="w-4 h-4" />
                          <span>پنل همکاری در فروش</span>
                        </span>
                        <ArrowLeft className="w-4 h-4" />
                      </Link>
                    </div>
                  </aside>

                  <div className="col-span-6 p-5 flex flex-col gap-4">
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
                      <span className="font-extrabold text-base text-light-on-surface">{activeMega.title}</span>
                      <Link
                        href={`/products?category=${activeMega.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="flex items-center gap-0.5 text-xs font-bold text-light-tertiary hover:underline"
                      >
                        <span>مشاهده همه</span>
                        <ChevronLeft className="w-4 h-4" />
                      </Link>
                    </div>

                    <div className="grid grid-cols-3 gap-5">
                      {activeMega.groups.map((grp) => (
                        <div key={grp.heading} className="flex flex-col gap-2">
                          <span className="text-xs font-extrabold text-light-primary border-r-2 border-light-primary pr-2">
                            {grp.heading}
                          </span>
                          {grp.items.map((sub) => (
                            <Link
                              key={sub}
                              href={`/products?q=${encodeURIComponent(sub)}`}
                              onClick={() => setMegaOpen(false)}
                              className="text-xs text-light-on-surface-variant hover:text-light-primary"
                            >
                              {sub}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="col-span-3 p-4 bg-light-surface-low border-r border-light-outline-variant flex flex-col justify-between gap-3">
                    <Link
                      href={activeMega.featured.href}
                      onClick={() => setMegaOpen(false)}
                      className="flex flex-col gap-1.5 group"
                    >
                      <div className="w-full h-32 rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeMega.featured.img}
                          alt={activeMega.featured.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-light-tertiary">پرفروش‌ترین این دسته</span>
                      <span className="text-xs font-bold text-light-on-surface group-hover:text-light-primary">
                        {activeMega.featured.title}
                      </span>
                      <span className="text-sm font-extrabold text-light-primary tabular-nums">
                        {activeMega.featured.price}
                      </span>
                    </Link>

                    <div className="bg-light-surface border border-light-outline-variant rounded-lg p-3 flex flex-col gap-1">
                      <span className="text-xs font-extrabold text-light-on-surface">همکاری در فروش و تامین</span>
                      <span className="text-[11px] text-light-on-surface-variant leading-5">
                        محصولات خود را بدون واسطه بفروشید یا نماینده فروش شوید.
                      </span>
                      <Link
                        href="/affiliate"
                        onClick={() => setMegaOpen(false)}
                        className="text-xs font-bold text-light-primary hover:underline pt-1"
                      >
                        شروع همکاری ←
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Floating Bottom-Left Direct Call Widget (Audio 1: Left side so mobile right-hand scroll isn't obstructed!) */}
      <div className="no-print fixed bottom-20 md:bottom-6 left-4 z-40 flex flex-col items-start gap-2">
        {callDrawerOpen && (
          <div className="bg-light-surface border border-light-outline-variant rounded-2xl shadow-2xl p-3.5 w-60 space-y-2.5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <span className="text-xs font-extrabold text-light-on-surface">مشاوره و تماس مستقیم</span>
              <button onClick={() => setCallDrawerOpen(false)} className="text-light-outline hover:text-light-on-surface">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {phones.map((ph) => (
                <a
                  key={ph}
                  href={`tel:${ph.replace(/[^0-9+]/g, "")}`}
                  className="flex items-center justify-between bg-saffron-tint/70 hover:bg-saffron-tint px-3 py-2 rounded-xl text-xs font-extrabold text-light-primary transition"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span dir="ltr" className="tabular-nums">{ph}</span>
                </a>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center gap-2">
          <a
            href={`tel:${primaryPhone.replace(/[^0-9+]/g, "")}`}
            onClick={(e) => {
              if (phones.length > 1) {
                e.preventDefault();
                setCallDrawerOpen((v) => !v);
              }
            }}
            aria-label="تماس مستقیم با مشاوره و فروش"
            title={`تماس مستقیم: ${primaryPhone}`}
            className="w-12 h-12 rounded-full bg-light-primary hover:bg-espresso-chocolate text-white shadow-xl flex items-center justify-center transition-transform hover:scale-105 ring-4 ring-saffron-caramel/25"
          >
            <Phone className="w-5 h-5" />
          </a>
        </div>
      </div>

      {/* Interactive City Selector Modal (Tabriz 3-Hour Express Focus — Audio 2) */}
      {cityModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-2xl w-full max-w-md max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-light-primary" />
                <h3 className="font-extrabold text-sm text-light-on-surface">انتخاب شهر برای محاسبه زمان ارسال</h3>
              </div>
              <button onClick={() => setCityModalOpen(false)} className="text-light-outline hover:text-light-on-surface">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-light-outline-variant space-y-3">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  در <strong>تبریز و حومه آذربایجان</strong>، سفارش کالاهای منتخب زیر <strong>۳ ساعت</strong> تحویل داده می‌شود!
                </span>
              </div>
              <input
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="جستجوی نام شهر یا استان..."
                className="w-full bg-light-surface-container rounded-lg px-3 py-2 text-xs outline-none focus:bg-white focus:ring-1 focus:ring-light-primary"
              />
            </div>

            <div className="overflow-y-auto divide-y divide-light-outline-variant flex-1">
              {filteredCities.map((c) => {
                const isSelected = selectedCity === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      setSelectedCity(c.name);
                      setCityModalOpen(false);
                    }}
                    className={`w-full px-5 py-3 flex items-center justify-between text-right hover:bg-light-surface-low transition ${
                      isSelected ? "bg-saffron-tint/60" : ""
                    }`}
                  >
                    <div>
                      <div className="text-xs font-extrabold text-light-on-surface flex items-center gap-2">
                        <span>{c.name}</span>
                        {TABRIZ_EXPRESS_CITIES.includes(c.name) && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                            ⚡ تحویل ۳ ساعته
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-light-on-surface-variant">{c.province}</div>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-light-outline" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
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
          href="/affiliate"
          className={`flex flex-col items-center justify-center gap-0.5 ${
            pathname === "/affiliate" ? "text-light-primary" : "text-light-on-surface-variant"
          }`}
        >
          <Handshake className="w-5 h-5" />
          <span>همکاری</span>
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

      {/* OTP Login Modal */}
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

            <div className="grid grid-cols-2 gap-1.5 bg-light-surface-low p-1 rounded-xl border border-light-outline-variant mb-5">
              <button
                type="button"
                onClick={() => setAuthMode("retail")}
                className={`py-2 rounded-lg text-xs font-bold transition ${
                  authMode === "retail"
                    ? "bg-light-surface text-light-on-surface border border-light-outline-variant"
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
