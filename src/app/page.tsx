"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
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
  Handshake,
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

const STORIES = [
  { title: "جشنواره شکلات", img: STITCH_IMAGES.chocolate, href: "/products?amazing=1", ring: "border-saffron-caramel" },
  { title: "ظروف فودگرید", img: STITCH_IMAGES.containers, href: "/products?category=plastic-packaging", ring: "border-saffron-caramel" },
  { title: "قالب‌های جدید", img: STITCH_IMAGES.molds, href: "/products?category=baking-molds", ring: "border-saffron-caramel" },
  { title: "ابزار خامه‌کشی", img: STITCH_IMAGES.nozzles, href: "/products?category=decorating-tools", ring: "border-saffron-caramel" },
  { title: "آرد بادام و پسته", img: STITCH_IMAGES.almondFlour, href: "/products?category=raw-ingredients", ring: "border-saffron-caramel" },
  { title: "خرید کارتنی کارگاه", icon: Store, href: "/wholesale", ring: "border-club-violet bg-violet-tint text-club-violet" },
  { title: "ارسال ۲ ساعته", icon: Zap, href: "/products?express=1", ring: "border-freshness-teal bg-teal-tint text-light-tertiary" },
  { title: "تم تولد و شمع", icon: PartyPopper, href: "/products?category=cake-boards-boxes", ring: "border-saffron-caramel bg-saffron-tint text-light-primary" },
];

const QUICK_CATEGORIES = [
  { title: "مواد اولیه قنادی", href: "/products?category=raw-ingredients", icon: Cookie, tint: "bg-saffron-tint text-light-primary" },
  { title: "شکلات و کاکائو", href: "/products?category=chocolate-cocoa", icon: Sparkles, tint: "bg-saffron-tint text-light-primary" },
  { title: "ظروف بسته‌بندی", href: "/products?category=plastic-packaging", icon: Package, tint: "bg-teal-tint text-light-tertiary" },
  { title: "قالب پخت و تارت", href: "/products?category=baking-molds", icon: Cake, tint: "bg-saffron-tint text-light-primary" },
  { title: "ابزار و ماسوره", href: "/products?category=decorating-tools", icon: Utensils, tint: "bg-saffron-tint text-light-primary" },
  { title: "جعبه کیک و شیرینی", href: "/products?category=cake-boards-boxes", icon: Box, tint: "bg-teal-tint text-light-tertiary" },
  { title: "تم تولد و تاپر", href: "/products", icon: PartyPopper, tint: "bg-saffron-tint text-light-primary" },
  { title: "خرید عمده کارگاهی", href: "/wholesale", icon: Award, tint: "bg-club-violet text-white", cardTint: "bg-violet-tint hover:border-club-violet" },
];

export default function HomePage() {
  const { lang, t, addToCart } = useStore();
  const [amazing, setAmazing] = useState<ProductCard[]>([]);
  const [bestsellers, setBestsellers] = useState<ProductCard[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 19);

  useEffect(() => {
    Promise.all([
      fetch("/api/products?amazing=1&limit=6").then((r) => r.json()),
      fetch("/api/products?sort=bestseller&limit=8").then((r) => r.json()),
    ])
      .then(([amz, best]) => {
        setAmazing(amz.items || []);
        setBestsellers(best.items || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 5 * 3600 + 42 * 60));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const hh = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mm = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const handleQuickAdd = (p: ProductCard) => {
    const title = pickLang(p as unknown as Record<string, unknown>, "title", lang);
    addToCart({
      productId: p.id,
      variantId: p.default_variant_id,
      slug: p.slug,
      title,
      variantLabel: p.default_variant_label || "استاندارد",
      emoji: p.emoji_visual || "🧁",
      price: Number(p.price),
      wholesalePrice: p.wholesale_price ? Number(p.wholesale_price) : null,
      wholesaleMinQty: p.wholesale_min_qty || 5,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 pt-5 pb-10 space-y-8">
      {/* 1. Stitch Story Highlights Strip */}
      <section aria-label="استوری‌های منتخب قنادی">
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {STORIES.map((st, idx) => {
            const Icon = st.icon;
            return (
              <Link key={idx} href={st.href} className="flex flex-col items-center gap-2 text-center group">
                <div
                  className={`w-16 h-16 rounded-full p-1 border-2 ${st.ring} flex items-center justify-center transition-transform group-hover:scale-105 bg-light-surface`}
                >
                  {st.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={st.img} alt={st.title} className="w-full h-full rounded-full object-cover" />
                  ) : Icon ? (
                    <Icon className="w-7 h-7" />
                  ) : null}
                </div>
                <span className="text-xs text-light-on-surface font-medium leading-tight">{st.title}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 2. Stitch Split Hero Banner (lg:col-span-5 Text + lg:col-span-7 Real Confectionery Photo) */}
      <section aria-label="بنر اصلی فروشگاه">
        <div className="rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-low grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col gap-3.5">
            <span className="inline-flex w-fit items-center gap-1.5 bg-teal-tint text-on-freshness-teal px-3 py-1 rounded-full text-xs font-bold">
              تضمین اصالت و گواهی فودگرید (Food-Grade)
            </span>
            <h1 className="text-2xl lg:text-[34px] font-extrabold text-light-on-surface leading-snug lg:leading-[46px]">
              از آرد و شکلات تا قالب و ظروف بسته‌بندی
            </h1>
            <p className="text-sm lg:text-[15px] text-light-on-surface-variant leading-7">
              تأمین کامل مواد اولیه قنادی و ظروف شفاف با قیمت تک و عمده کارتنی، آماده ارسال فوری از انبار مرکزی.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/products?amazing=1"
                className="inline-flex items-center justify-center bg-light-primary text-light-on-primary px-6 py-3 rounded-lg text-sm font-bold hover:opacity-90 transition"
              >
                مشاهده شگفت‌انگیزها
              </Link>
              <Link
                href="/wholesale"
                className="inline-flex items-center justify-center bg-light-surface border border-light-outline-variant text-light-on-surface px-6 py-3 rounded-lg text-sm font-bold hover:bg-light-surface-container transition"
              >
                استعلام قیمت عمده
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 h-64 sm:h-80 lg:h-[380px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={STITCH_IMAGES.hero}
              alt="لوازم قنادی، شکلات و ظروف بسته‌بندی گسترش پلاستیک"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 3. Stitch 8-Column Quick Access Category Icon Tiles */}
      <section aria-label="دسترسی سریع دسته‌بندی‌ها">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {QUICK_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                href={cat.href}
                className={`flex flex-col items-center gap-2.5 p-3.5 rounded-xl border border-light-outline-variant ${
                  cat.cardTint || "bg-light-surface hover:border-light-primary"
                } transition-colors text-center group`}
              >
                <div className={`w-12 h-12 rounded-full ${cat.tint} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-light-on-surface">{cat.title}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Stitch Saffron-Caramel Amazing Offer Container (#D97218) */}
      <section aria-label="پیشنهاد شگفت‌انگیز قنادی">
        <div className="bg-saffron-caramel rounded-2xl p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Right Summary & Live Countdown */}
          <div className="lg:col-span-3 flex flex-col justify-between text-on-saffron-caramel py-1 gap-4">
            <div className="flex flex-col gap-3">
              <span className="inline-flex w-fit items-center bg-espresso-chocolate text-on-espresso-chocolate px-3 py-1 rounded-full text-xs font-bold">
                فروش ویژه امروز
              </span>
              <h2 className="text-2xl font-extrabold text-on-saffron-caramel leading-tight">
                پیشنهاد شگفت‌انگیز قنادی
              </h2>
              <p className="text-sm text-on-saffron-caramel/90 leading-6">
                تخفیف‌های روزانه روی مواد اولیه و ظروف پرتقاضا تا پایان شمارش معکوس.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 tabular-nums" dir="ltr">
                <span className="bg-light-surface text-light-on-surface px-3 py-1.5 rounded-lg font-extrabold text-base min-w-[44px] text-center">
                  {hh}
                </span>
                <span className="font-extrabold text-on-saffron-caramel">:</span>
                <span className="bg-light-surface text-light-on-surface px-3 py-1.5 rounded-lg font-extrabold text-base min-w-[44px] text-center">
                  {mm}
                </span>
                <span className="font-extrabold text-on-saffron-caramel">:</span>
                <span className="bg-light-surface text-light-on-surface px-3 py-1.5 rounded-lg font-extrabold text-base min-w-[44px] text-center">
                  {ss}
                </span>
              </div>
              <Link
                href="/products?amazing=1"
                className="inline-flex items-center gap-1 text-sm font-extrabold text-on-saffron-caramel hover:underline"
              >
                <span>مشاهده همه شگفت‌انگیزها</span>
                <ChevronLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 3 Amazing Offer Product Cards with Real Stitch Photography */}
          <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-stretch">
            {amazing.slice(0, 3).map((p) => {
              const title = pickLang(p as unknown as Record<string, unknown>, "title", lang);
              const price = Number(p.price);
              const old = p.compare_at_price ? Number(p.compare_at_price) : Math.round(price * 1.18);
              const pct = old > price ? Math.round(((old - price) / old) * 100) : 15;
              const photo = getProductImage(p.slug, p.title_fa, p.category_fa);

              return (
                <article
                  key={p.id}
                  className="h-full bg-light-surface rounded-xl p-3.5 flex flex-col justify-between gap-3 border border-light-outline-variant"
                >
                  <Link href={`/product/${p.slug}`} className="flex flex-col gap-2.5 group">
                    <div className="w-full h-44 bg-light-surface-low rounded-lg overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <span className="text-[11px] font-bold text-light-tertiary">
                      {p.express_today ? "گواهی فودگرید + ارسال ۲ ساعته" : "موجود در انبار گسترش پلاستیک"}
                    </span>
                    <h3 className="text-sm font-bold text-light-on-surface leading-6 line-clamp-2 group-hover:text-light-primary">
                      {title}
                    </h3>
                  </Link>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="bg-saffron-caramel text-on-saffron-caramel px-2.5 py-0.5 rounded-full text-xs font-extrabold tabular-nums">
                        {pct}٪
                      </span>
                      <div className="flex flex-col items-end">
                        <span className="text-sm font-extrabold text-light-on-surface tabular-nums">
                          {formatPrice(price)} {t("toman")}
                        </span>
                        <span className="text-[11px] text-light-on-surface-variant line-through tabular-nums">
                          {formatPrice(old)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(p)}
                      className="w-full bg-light-primary text-light-on-primary py-2 rounded-lg text-xs font-bold hover:opacity-90 transition"
                    >
                      افزودن به سبد خرید
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Stitch Bestsellers Grid (پرفروش‌ترین کالاهای هفته with #1..#8 Teal Badges & Real Photos) */}
      <section aria-label="پرفروش‌ترین کالاهای هفته" className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-6 h-6 text-light-tertiary" />
            <h2 className="text-xl font-extrabold text-light-on-surface">پرفروش‌ترین کالاهای هفته</h2>
          </div>
          <Link
            href="/products?sort=bestseller"
            className="text-sm font-bold text-light-tertiary hover:underline flex items-center gap-0.5"
          >
            <span>مشاهده همه</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {bestsellers.slice(0, 8).map((p, idx) => {
            const title = pickLang(p as unknown as Record<string, unknown>, "title", lang);
            const photo = getProductImage(p.slug, p.title_fa, p.category_fa);

            return (
              <article
                key={p.id}
                className="h-full bg-light-surface border border-light-outline-variant rounded-xl p-3.5 flex flex-col justify-between gap-3 hover:border-light-primary/60 transition-colors"
              >
                <Link href={`/product/${p.slug}`} className="flex flex-col gap-2.5 group">
                  <div className="relative w-full h-44 bg-light-surface-low rounded-lg overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2 right-2 bg-freshness-teal text-on-freshness-teal px-2.5 py-0.5 rounded-full text-xs font-extrabold tabular-nums">
                      #{idx + 1}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-light-on-surface leading-6 line-clamp-2 group-hover:text-light-primary">
                    {title}
                  </h3>
                  <span
                    className={`text-xs font-semibold ${
                      p.wholesale_price ? "text-club-violet" : "text-light-tertiary"
                    }`}
                  >
                    {p.wholesale_price
                      ? "تخفیف پلکانی باشگاه قنادان"
                      : p.express_today
                      ? "ارسال فوری ۲ ساعته"
                      : "موجود در انبار گسترش پلاستیک"}
                  </span>
                </Link>

                <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                  <span className="text-sm font-extrabold text-light-on-surface tabular-nums">
                    {formatPrice(p.price)} {t("toman")}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuickAdd(p)}
                    className="bg-light-surface-container text-light-on-surface px-3.5 py-1.5 rounded-lg text-xs font-bold hover:bg-light-primary hover:text-light-on-primary transition-colors"
                  >
                    افزودن
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 6. Stitch Confectioners Club B2B Banner (#F7EDFF + #7C3AED) */}
      <section aria-label="باشگاه قنادان و کارگاه‌ها">
        <div className="bg-violet-tint border border-light-outline-variant rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-club-violet text-on-club-violet flex items-center justify-center shrink-0">
              <Award className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg lg:text-xl font-extrabold text-light-on-surface">
                باشگاه قنادان و کارگاه‌های قنادی (خرید عمده و کارتنی)
              </h2>
              <p className="text-sm text-light-on-surface-variant">
                دریافت قیمت همکار، فاکتور رسمی، تخفیف پلکانی روی کارتن و ارسال مستقیم با باربری به سراسر کشور.
              </p>
            </div>
          </div>
          <Link
            href="/wholesale"
            className="shrink-0 bg-club-violet text-on-club-violet px-6 py-3 rounded-lg text-sm font-bold hover:opacity-90 transition"
          >
            ثبت‌نام همکار و قناد
          </Link>
        </div>
      </section>

      {/* 7. Affiliate Marketing Quick Highlight (Feature #3) */}
      <section aria-label="همکاری در فروش گسترش پلاستیک">
        <div className="bg-saffron-tint/70 border border-saffron-caramel/30 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-saffron-caramel text-on-saffron-caramel flex items-center justify-center shrink-0">
              <Handshake className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-light-on-surface">
                سیستم همکاری در فروش گسترش پلاستیک (پورسانت ۵٪ تا ۸٪ خودکار)
              </h3>
              <p className="text-xs text-light-on-surface-variant mt-0.5">
                ویژه مربیان قنادی، بلاگرها و بازاریاب‌ها؛ لینک و کیوآرکد اختصاصی بگیرید و از هر سفارش پورسانت دریافت کنید.
              </p>
            </div>
          </div>
          <Link
            href="/affiliate"
            className="shrink-0 bg-light-primary text-light-on-primary px-5 py-2.5 rounded-lg text-xs font-bold hover:opacity-90"
          >
            دریافت لینک و کیوآرکد همکاری
          </Link>
        </div>
      </section>
    </div>
  );
}
