"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Award,
  Zap,
  Sparkles,
  Store,
  Package,
  Cake,
  Cookie,
  Utensils,
  Box,
  PartyPopper,
  MapPin,
  Tag,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, pickLang } from "@/lib/i18n";
import { getProductImage, STITCH_IMAGES } from "@/lib/productImages";

interface ProductCard {
  id: number;
  sku: string;
  slug: string;
  brand: string;
  title_fa: string;
  title_tr: string;
  title_en: string;
  emoji_visual: string;
  is_amazing: boolean;
  express_today: boolean;
  express_tabriz?: boolean;
  tabriz_express_note?: string;
  sales_count: number;
  price: string;
  compare_at_price: string | null;
  wholesale_price: string | null;
  wholesale_min_qty: number;
  stock: number;
  default_variant_id: number;
  default_variant_label: string;
  category_fa: string;
  category_slug: string;
}

const HERO_SLIDES = [
  {
    badge: "تضمین اصالت و گواهی فودگرید (Food-Grade)",
    title: "از آرد و شکلات تا قالب و ظروف بسته‌بندی",
    subtitle: "تأمین کامل مواد اولیه قنادی و ظروف شفاف با قیمت تک و عمده کارتنی — ارسال فوری",
    cta: "مشاهده جشنواره تخفیف‌ها",
    href: "/products?amazing=1",
    img: STITCH_IMAGES.hero,
    bgClass: "from-[#3B1D0E]/90 via-[#3B1D0E]/65 to-transparent",
  },
  {
    badge: "پخش مستقیم انبار مرکزی گسترش پلاستیک",
    title: "ظروف جار دسر و جعبه کیک شفاف فودگرید",
    subtitle: "خرید بسته‌ای و کارتنی با تخفیف پلکانی ویژه کارگاه‌ها، کافه‌ها و قنادان سراسر ایران",
    cta: "مشاهده ظروف بسته‌بندی",
    href: "/products?category=plastic-packaging",
    img: STITCH_IMAGES.containers,
    bgClass: "from-[#004D46]/90 via-[#004D46]/60 to-transparent",
  },
  {
    badge: "برندهای معتبر جهانی شکلات و کاکائو",
    title: "شکلات کارات، کاکائو هلندی و قالب‌های پلاتینیوم",
    subtitle: "تضمین تاریخ تولید تازه، نگهداری استاندارد و ارسال ۳ ساعته ویژه تبریز",
    cta: "خرید مواد اولیه قنادی",
    href: "/products?category=raw-ingredients",
    img: STITCH_IMAGES.molds,
    bgClass: "from-[#7A3B00]/90 via-[#7A3B00]/60 to-transparent",
  },
];

// Vibrant filled stories placed BELOW the full-width hero banner (Audio 3!)
const STORIES = [
  { title: "جشنواره شکلات", img: STITCH_IMAGES.chocolate, href: "/products?amazing=1", ring: "border-saffron-caramel" },
  { title: "ظروف فودگرید", img: STITCH_IMAGES.containers, href: "/products?category=plastic-packaging", ring: "border-freshness-teal" },
  { title: "قالب‌های جدید", img: STITCH_IMAGES.molds, href: "/products?category=baking-molds", ring: "border-saffron-caramel" },
  { title: "ابزار خامه‌کشی", img: STITCH_IMAGES.nozzles, href: "/products?category=decorating-tools", ring: "border-espresso-chocolate" },
  { title: "آرد بادام و پسته", img: STITCH_IMAGES.almondFlour, href: "/products?category=raw-ingredients", ring: "border-saffron-caramel" },
  {
    title: "خرید کارتنی کارگاه",
    icon: Store,
    href: "/wholesale",
    ring: "border-club-violet",
    fill: "bg-club-violet text-white",
  },
  {
    title: "تحویل ۳ ساعته تبریز",
    icon: Zap,
    href: "/products?tabrizExpress=1",
    ring: "border-emerald-600",
    fill: "bg-freshness-teal text-white",
  },
  {
    title: "تم تولد و شمع",
    icon: PartyPopper,
    href: "/products?category=cake-boards-boxes",
    ring: "border-saffron-caramel",
    fill: "bg-saffron-caramel text-white",
  },
];

// 4 Promo Banners Row (Digikala style below Amazing Offers — Audio 3!)
const PROMO_TILES = [
  {
    tag: "تا ۲۲٪ تخفیف",
    title: "جشنواره شکلات و کاکائو",
    sub: "کارات، بنسروپ و شکلات سکه‌ای",
    img: STITCH_IMAGES.chocolate,
    href: "/products?category=chocolate-cocoa",
    accent: "from-espresso-chocolate/90 to-espresso-chocolate/35",
  },
  {
    tag: "گواهی Food-Grade",
    title: "ظروف جار دسر و جعبه کیک",
    sub: "شفاف، نشکن و قابل سفارش کارتنی",
    img: STITCH_IMAGES.containers,
    href: "/products?category=plastic-packaging",
    accent: "from-[#006A61]/90 to-[#006A61]/30",
  },
  {
    tag: "پرفروش قنادان",
    title: "قالب‌های سیلیکونی فرانسوی",
    sub: "نسوز پلاتینیوم در ده‌ها طرح جدید",
    img: STITCH_IMAGES.molds,
    href: "/products?category=baking-molds",
    accent: "from-light-primary/90 to-light-primary/30",
  },
  {
    tag: "ابزار حرفه‌ای",
    title: "ست ماسوره و صفحه گردان",
    sub: "ملزومات تزیین و خامه‌کشی کیک",
    img: STITCH_IMAGES.nozzles,
    href: "/products?category=decorating-tools",
    accent: "from-club-violet/90 to-club-violet/30",
  },
];

const QUICK_CATEGORIES = [
  { title: "مواد اولیه قنادی", href: "/products?category=raw-ingredients", icon: Cookie, bg: "bg-saffron-caramel text-white" },
  { title: "شکلات و کاکائو", href: "/products?category=chocolate-cocoa", icon: Sparkles, bg: "bg-espresso-chocolate text-white" },
  { title: "ظروف بسته‌بندی", href: "/products?category=plastic-packaging", icon: Package, bg: "bg-freshness-teal text-white" },
  { title: "قالب پخت و تارت", href: "/products?category=baking-molds", icon: Cake, bg: "bg-light-primary text-white" },
  { title: "ابزار و ماسوره", href: "/products?category=decorating-tools", icon: Utensils, bg: "bg-amber-600 text-white" },
  { title: "جعبه کیک و شیرینی", href: "/products?category=cake-boards-boxes", icon: Box, bg: "bg-teal-700 text-white" },
  { title: "تم تولد و تاپر", href: "/products", icon: PartyPopper, bg: "bg-rose-600 text-white" },
  { title: "خرید عمده کارگاهی", href: "/wholesale", icon: Award, bg: "bg-club-violet text-white" },
];

export default function HomePage() {
  const {
    lang,
    t,
    company,
    brands,
    selectedCity,
    setCityModalOpen,
    isTabrizExpressCity,
  } = useStore();

  const [slideIdx, setSlideIdx] = useState(0);
  const [amazing, setAmazing] = useState<ProductCard[]>([]);
  const [bestsellers, setBestsellers] = useState<ProductCard[]>([]);
  const [tabrizItems, setTabrizItems] = useState<ProductCard[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 19);

  const amazingEnabled = company?.amazing_section_enabled !== false;
  const amazingSource = company?.amazing_source || "discounted";

  useEffect(() => {
    const tmr = setInterval(() => {
      setSlideIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(tmr);
  }, []);

  useEffect(() => {
    const amzUrl =
      amazingSource === "discounted"
        ? "/api/products?discounted=1&limit=10"
        : amazingSource === "amazing"
        ? "/api/products?amazing=1&limit=10"
        : `/api/products?category=${encodeURIComponent(amazingSource)}&limit=10`;

    Promise.all([
      fetch(amzUrl).then((r) => r.json()),
      fetch("/api/products?sort=bestseller&limit=10").then((r) => r.json()),
      fetch("/api/products?tabrizExpress=1&limit=8").then((r) => r.json()),
    ])
      .then(([amz, best, tbz]) => {
        const amzRows = amz.items || [];
        setAmazing(amzRows.length > 0 ? amzRows : (best.items || []).slice(0, 6));
        setBestsellers(best.items || []);
        setTabrizItems(tbz.items || []);
      })
      .catch(() => {});
  }, [amazingSource]);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 5 * 3600 + 42 * 60));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const hh = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mm = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <div className="pb-8 space-y-6">
      {/* 1. FULL-WIDTH DIGIKALA-STYLE WIDE HERO BANNER SLIDER (Audio 3: Right at the top!) */}
      <section aria-label="بنر اسلایدر اصلی فروشگاه" className="relative w-full overflow-hidden bg-espresso-chocolate">
        <div className="relative w-full h-[250px] sm:h-[340px] lg:h-[400px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeSlide.img}
            alt={activeSlide.title}
            className="w-full h-full object-cover object-center transition-all duration-500"
          />
          <div className={`absolute inset-0 bg-gradient-to-l ${activeSlide.bgClass}`} />

          <div className="absolute inset-0 max-w-7xl mx-auto px-5 lg:px-8 flex flex-col justify-center">
            <div className="max-w-xl space-y-3 text-white">
              <span className="inline-flex w-fit items-center gap-1.5 bg-white/15 backdrop-blur-xs border border-white/25 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold">
                {activeSlide.badge}
              </span>
              <h1 className="text-xl sm:text-3xl lg:text-[38px] font-extrabold leading-tight">
                {activeSlide.title}
              </h1>
              <p className="text-xs sm:text-sm lg:text-base text-white/90 leading-6 max-w-lg">
                {activeSlide.subtitle}
              </p>
              <div className="pt-1">
                <Link
                  href={activeSlide.href}
                  className="inline-flex items-center gap-1.5 bg-saffron-caramel hover:bg-light-primary text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-extrabold transition shadow-md"
                >
                  <span>{activeSlide.cta}</span>
                  <ChevronLeft className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Slider Arrows */}
          <div className="hidden sm:flex items-center gap-2 absolute bottom-5 right-8 z-10">
            <button
              type="button"
              aria-label="اسلاید قبلی"
              onClick={() => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-light-on-surface flex items-center justify-center shadow"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="اسلاید بعدی"
              onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
              className="w-9 h-9 rounded-full bg-white/90 hover:bg-white text-light-on-surface flex items-center justify-center shadow"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>

          {/* Slider Dots */}
          <div className="absolute bottom-4 inset-x-0 flex justify-center gap-1.5 z-10">
            {HERO_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`اسلاید ${idx + 1}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === slideIdx ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 lg:px-6 space-y-7">
        {/* 2. VIBRANT CIRCULAR STORIES / SHORTCUTS BELOW BANNER (Audio 3: Below banner + solid colored circles!) */}
        <section aria-label="استوری‌ها و میانبرهای قنادی">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            {STORIES.map((st, idx) => {
              const Icon = st.icon;
              return (
                <Link key={idx} href={st.href} className="flex flex-col items-center gap-2 text-center group">
                  <div
                    className={`w-16 h-16 rounded-full p-[3px] border-2 ${st.ring} transition-transform group-hover:scale-105 bg-light-surface`}
                  >
                    {st.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={st.img} alt={st.title} className="w-full h-full rounded-full object-cover" />
                    ) : Icon ? (
                      <div className={`w-full h-full rounded-full ${st.fill} flex items-center justify-center shadow-inner`}>
                        <Icon className="w-7 h-7" />
                      </div>
                    ) : null}
                  </div>
                  <span className="text-[11px] sm:text-xs text-light-on-surface font-bold leading-tight">
                    {st.title}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. DIGIKALA-STYLE YELLOW "تحویل ۳ ساعته تبریز" EXPRESS BAR (Audio 2!) */}
        <section aria-label="تحویل ۳ ساعته تبریز">
          <div
            className={`rounded-2xl border transition-all overflow-hidden ${
              isTabrizExpressCity
                ? "bg-amber-50 border-amber-400"
                : "bg-[#FEF3C7] border-amber-300"
            }`}
          >
            <div className="px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Zap className="w-5 h-5" />
                </span>
                <div>
                  <div className="text-sm font-extrabold text-amber-950 flex items-center gap-2">
                    <span>تحویل ۳ ساعته در تبریز و حومه آذربایجان</span>
                    {isTabrizExpressCity && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-600 text-white">
                        فعال برای {selectedCity}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-amber-900/80 mt-0.5">
                    {isTabrizExpressCity
                      ? "کالاهای زیر هم‌اکنون در انبار آماده ارسال سریع زیر ۳ ساعت به آدرس شما هستند:"
                      : "برای بررسی امکان ارسال فوری ۳ ساعته و مشاهده کالاهای آماده تحویل، شهر خود را انتخاب کنید."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold transition shrink-0 shadow-xs"
              >
                <MapPin className="w-4 h-4" />
                <span>{selectedCity ? `تغییر شهر (${selectedCity})` : "انتخاب شهر (تبریز)"}</span>
              </button>
            </div>

            {/* Expands cleanly when Tabriz / Azarbaijan is selected! */}
            {isTabrizExpressCity && tabrizItems.length > 0 && (
              <div className="px-4 sm:px-6 pb-4 pt-1 flex gap-3 overflow-x-auto no-scrollbar">
                {tabrizItems.map((p) => {
                  const title = pickLang(p as unknown as Record<string, unknown>, "title", lang);
                  return (
                    <Link
                      key={p.id}
                      href={`/product/${p.slug}`}
                      className="w-[162px] shrink-0 bg-white border border-amber-200 rounded-xl p-2.5 flex flex-col justify-between gap-2 hover:border-amber-500 transition group"
                    >
                      <div className="space-y-2">
                        <div className="relative h-28 rounded-lg overflow-hidden bg-light-surface-low">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getProductImage(p.slug, p.title_fa, p.category_fa)}
                            alt={title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className="absolute top-1.5 right-1.5 bg-amber-500 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">
                            ⚡ ۳ ساعته
                          </span>
                        </div>
                        <div className="text-[11px] font-bold text-light-on-surface line-clamp-2 leading-4">
                          {title}
                        </div>
                      </div>
                      <div className="text-xs font-extrabold text-light-primary tabular-nums text-left pt-1 border-t border-light-outline-variant">
                        {formatPrice(p.price)} {t("toman")}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* 4. COMPACT DIGIKALA AMAZING OFFERS CAROUSEL (Admin ON/OFF Toggleable + Compact Cards, NO Add Button!) */}
        {amazingEnabled && amazing.length > 0 && (
          <section aria-label="پیشنهاد شگفت‌انگیز قنادی">
            <div className="bg-saffron-caramel rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row gap-4 items-stretch">
              {/* Compact Amazing Side Block */}
              <div className="lg:w-44 shrink-0 flex lg:flex-col justify-between items-center lg:items-start text-white gap-3 py-1">
                <div className="space-y-2">
                  <span className="inline-block bg-espresso-chocolate text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                    پیشنهاد شگفت‌انگیز
                  </span>
                  <h2 className="text-lg lg:text-xl font-extrabold leading-snug">
                    شگفت‌انگیز قنادی
                  </h2>
                </div>

                <div className="flex flex-col items-end lg:items-start gap-2.5">
                  <div className="flex items-center gap-1 tabular-nums text-xs" dir="ltr">
                    <span className="bg-white text-light-on-surface px-2 py-1 rounded-md font-extrabold min-w-[30px] text-center">
                      {hh}
                    </span>
                    <span className="font-bold">:</span>
                    <span className="bg-white text-light-on-surface px-2 py-1 rounded-md font-extrabold min-w-[30px] text-center">
                      {mm}
                    </span>
                    <span className="font-bold">:</span>
                    <span className="bg-white text-light-on-surface px-2 py-1 rounded-md font-extrabold min-w-[30px] text-center">
                      {ss}
                    </span>
                  </div>
                  <Link
                    href="/products?amazing=1"
                    className="inline-flex items-center gap-0.5 text-xs font-extrabold text-white hover:underline"
                  >
                    <span>مشاهده همه</span>
                    <ChevronLeft className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Compact Horizontal Digikala Cards (Photo + Title + % + Price ONLY — Click -> PDP!) */}
              <div className="flex-1 flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {amazing.map((p) => {
                  const title = pickLang(p as unknown as Record<string, unknown>, "title", lang);
                  const price = Number(p.price);
                  const old = p.compare_at_price ? Number(p.compare_at_price) : Math.round(price * 1.16);
                  const pct = old > price ? Math.round(((old - price) / old) * 100) : 14;

                  return (
                    <Link
                      key={p.id}
                      href={`/product/${p.slug}`}
                      className="w-[166px] shrink-0 bg-white rounded-xl p-2.5 flex flex-col justify-between gap-2 hover:shadow-md transition group"
                    >
                      <div className="space-y-2">
                        <div className="w-full h-32 rounded-lg overflow-hidden bg-light-surface-low">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getProductImage(p.slug, p.title_fa, p.category_fa)}
                            alt={title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <h3 className="text-xs font-bold text-light-on-surface line-clamp-2 leading-5 group-hover:text-light-primary">
                          {title}
                        </h3>
                      </div>

                      <div className="pt-1 flex items-end justify-between gap-1">
                        <span className="bg-saffron-caramel text-white px-2 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums">
                          {pct}٪
                        </span>
                        <div className="flex flex-col items-end leading-tight">
                          <span className="text-xs font-extrabold text-light-on-surface tabular-nums">
                            {formatPrice(price)} <span className="text-[10px] font-normal">ت</span>
                          </span>
                          <span className="text-[10px] text-light-outline line-through tabular-nums">
                            {formatPrice(old)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 5. 4-COLUMN PROMO BANNERS GRID (Digikala Style Below Amazing Offers — Audio 3!) */}
        <section aria-label="بنرهای پیشنهادی قنادی">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {PROMO_TILES.map((b) => (
              <Link
                key={b.title}
                href={b.href}
                className="relative h-36 sm:h-40 rounded-2xl overflow-hidden border border-light-outline-variant group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.img}
                  alt={b.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className={`absolute inset-0 bg-gradient-to-t ${b.accent}`} />
                <div className="absolute inset-0 p-3.5 flex flex-col justify-between text-white">
                  <span className="w-fit text-[10px] font-extrabold bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full">
                    {b.tag}
                  </span>
                  <div>
                    <div className="text-sm font-extrabold leading-snug">{b.title}</div>
                    <div className="text-[11px] text-white/85 line-clamp-1">{b.sub}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 6. QUICK ACCESS CATEGORIES (Moved 1 Step Lower, Below Amazing & 4 Banners — Audio 3!) */}
        <section aria-label="خرید بر اساس دسته‌بندی" className="space-y-3">
          <h2 className="text-base sm:text-lg font-extrabold text-light-on-surface text-center">
            خرید بر اساس دسته‌بندی لوازم قنادی
          </h2>
          <div className="grid grid-cols-4 lg:grid-cols-8 gap-3">
            {QUICK_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.title}
                  href={cat.href}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl border border-light-outline-variant bg-light-surface hover:border-light-primary transition text-center group"
                >
                  <div className={`w-11 h-11 rounded-full ${cat.bg} flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold text-light-on-surface leading-tight">{cat.title}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 7. COMPACT DIGIKALA BESTSELLERS GRID (Tight Cards, NO Add Button — Click -> PDP!) */}
        <section aria-label="پرفروش‌ترین کالاهای هفته" className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-light-tertiary" />
              <h2 className="text-lg font-extrabold text-light-on-surface">پرفروش‌ترین کالاهای هفته</h2>
            </div>
            <Link
              href="/products?sort=bestseller"
              className="text-xs font-bold text-light-tertiary hover:underline flex items-center gap-0.5"
            >
              <span>مشاهده همه</span>
              <ChevronLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 items-stretch">
            {bestsellers.slice(0, 10).map((p, idx) => {
              const title = pickLang(p as unknown as Record<string, unknown>, "title", lang);
              const price = Number(p.price);
              const old = p.compare_at_price ? Number(p.compare_at_price) : 0;
              const pct = old > price ? Math.round(((old - price) / old) * 100) : 0;

              return (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className="bg-light-surface border border-light-outline-variant rounded-xl p-3 flex flex-col justify-between gap-2.5 hover:border-light-primary/70 hover:shadow-xs transition group"
                >
                  <div className="space-y-2">
                    <div className="relative w-full h-32 sm:h-36 bg-light-surface-low rounded-lg overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getProductImage(p.slug, p.title_fa, p.category_fa)}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-1.5 right-1.5 bg-freshness-teal text-white px-2 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums">
                        #{idx + 1}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-light-on-surface leading-5 line-clamp-2 group-hover:text-light-primary">
                      {title}
                    </h3>
                  </div>

                  <div className="pt-2 border-t border-light-outline-variant flex items-end justify-between gap-1">
                    {pct > 0 ? (
                      <span className="bg-saffron-caramel text-white px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums">
                        {pct}٪
                      </span>
                    ) : (
                      <span className="text-[10px] text-light-tertiary font-bold">موجود</span>
                    )}
                    <div className="flex flex-col items-end leading-tight">
                      <span className="text-xs sm:text-sm font-extrabold text-light-on-surface tabular-nums">
                        {formatPrice(price)} <span className="text-[10px] font-normal">تومان</span>
                      </span>
                      {old > price && (
                        <span className="text-[10px] text-light-outline line-through tabular-nums">
                          {formatPrice(old)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 8. POPULAR BRANDS STRIP (Audio 2: Admin-Managed Brands Linking to /brand/[slug]!) */}
        {brands.length > 0 && (
          <section
            aria-label="محبوب‌ترین برندها"
            className="bg-light-surface border border-light-outline-variant rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-center gap-2">
              <Tag className="w-5 h-5 text-saffron-caramel" />
              <h2 className="text-lg font-extrabold text-light-on-surface">محبوب‌ترین برندهای قنادی</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {brands.map((b) => (
                <Link
                  key={b.id}
                  href={`/brand/${b.slug}`}
                  className="border border-light-outline-variant rounded-xl p-3 flex flex-col items-center gap-2 hover:border-light-primary hover:bg-light-surface-low transition text-center group"
                >
                  <div className="w-16 h-16 rounded-full overflow-hidden border border-light-outline-variant bg-light-surface-low flex items-center justify-center">
                    {b.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={b.logo_url}
                        alt={b.name_fa}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <span className="font-extrabold text-lg text-light-primary">
                        {b.name_fa.slice(0, 2)}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-extrabold text-light-on-surface group-hover:text-light-primary">
                    {b.name_fa}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
