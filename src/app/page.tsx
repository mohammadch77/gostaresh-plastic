"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Flame, Star, Truck, Sparkles, Handshake, Phone } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, pickLang } from "@/lib/i18n";

interface ProductSummary {
  id: number;
  sku: string;
  slug: string;
  brand: string;
  title_fa: string;
  title_tr: string;
  title_en: string;
  emoji_visual: string;
  expiry_date?: string | null;
  express_today: boolean;
  rating_avg: string;
  sales_count: number;
  default_variant_id: number;
  default_variant_label: string;
  price: string;
  compare_at_price?: string | null;
  wholesale_price?: string | null;
  wholesale_min_qty?: number;
  stock: number;
}

const STORIES = [
  { icon: "🍫", fa: "شکلات تازه", tr: "Taze Çikolata", en: "Fresh Chocolate", href: "/products?category=chocolate-cream" },
  { icon: "🥮", fa: "قالب سیلیکونی", tr: "Silikon Kalıp", en: "Silicone Molds", href: "/products?category=silicone-molds" },
  { icon: "🥡", fa: "ظروف کیک", tr: "Pasta Kabı", en: "Cake Boxes", href: "/products?category=cake-containers" },
  { icon: "🌾", fa: "آرد نول روز", tr: "Pastacılık Unu", en: "Pastry Flour", href: "/products?category=flour-mixes" },
  { icon: "📦", fa: "فروش کارتنی", tr: "Toptan Koli", en: "Wholesale", href: "/products?wholesale=1", pro: true },
  { icon: "🎂", fa: "ست ماسوره", tr: "Duy Seti", en: "Nozzles", href: "/products?category=piping-nozzles" },
  { icon: "🎨", fa: "رنگ خوراکی", tr: "Gıda Boyası", en: "Food Colors", href: "/products?category=colors-flavors" },
  { icon: "🎉", fa: "تم تولد", tr: "Parti Süsü", en: "Party", href: "/products?category=birthday-yalda" },
];

export default function HomePage() {
  const { lang, t, addToCart, company } = useStore();
  const [amazing, setAmazing] = useState<ProductSummary[]>([]);
  const [bestsellers, setBestsellers] = useState<ProductSummary[]>([]);
  const [countdown, setCountdown] = useState({ h: 6, m: 42, s: 19 });

  useEffect(() => {
    fetch("/api/bootstrap")
      .then((r) => r.json())
      .then((d) => {
        if (d.amazingProducts) setAmazing(d.amazingProducts);
        if (d.bestsellers) setBestsellers(d.bestsellers);
      })
      .catch(() => {});

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.s > 0) return { ...prev, s: prev.s - 1 };
        if (prev.m > 0) return { ...prev, m: prev.m - 1, s: 59 };
        return { h: prev.h > 0 ? prev.h - 1 : 23, m: 59, s: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const pad = (n: number) => {
    const s = String(n).padStart(2, "0");
    return lang === "fa" ? s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]) : s;
  };

  return (
    <div className="max-w-[1336px] mx-auto px-3 md:px-4 pb-8">
      {/* 1. Digikala Stories Row */}
      <section className="flex items-center gap-4 md:gap-6 overflow-x-auto no-scrollbar py-4">
        {STORIES.map((st, idx) => (
          <Link key={idx} href={st.href} className="flex flex-col items-center gap-1.5 min-w-[74px] group">
            <div
              className={`w-[68px] h-[68px] md:w-[74px] md:h-[74px] rounded-full p-[2.5px] ${
                st.pro
                  ? "bg-gradient-to-tr from-[#7C3AED] to-[#D97218]"
                  : "bg-gradient-to-tr from-[#D97218] to-[#F59E0B]"
              } group-hover:scale-105 transition`}
            >
              <div className="w-full h-full rounded-full bg-brand-primarySoft border-2 border-white flex items-center justify-center text-2xl md:text-3xl">
                {st.icon}
              </div>
            </div>
            <span className="text-[11px] font-bold text-dk-body text-center leading-tight">
              {st[lang]}
            </span>
          </Link>
        ))}
      </section>

      {/* 2. Digikala Wide Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-l from-[#3B1D0E] via-[#663114] to-[#D97218] text-white p-6 md:p-10 mb-5 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="max-w-2xl z-10">
          <span className="inline-block bg-white/15 border border-white/25 px-3 py-1 rounded-full text-[11px] font-bold mb-3">
            🧁 فروشگاه جامع لوازم قنادی گسترش پلاستیک (ظرفیت بیش از ۱۰,۰۰۰ قلم کالا)
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold leading-snug mb-2">
            {lang === "fa"
              ? "از آرد تازه تا قالب و ظروف بسته‌بندی؛ یکجا و به قیمت عمده"
              : lang === "tr"
              ? "Taze Undan Silikon Kalıba ve Ambalaja — Tek Adreste Toptan Fiyat"
              : "From Fresh Flour to Silicone Molds & Packaging — Direct Wholesale"}
          </h1>
          <p className="text-xs md:text-sm text-white/90 leading-relaxed mb-5">
            {lang === "fa"
              ? "خرید راحت برای مصرف خانگی تا کارگاه‌های بزرگ قنادی • نمایش شفاف تاریخ انقضا • ارسال فوری ۲ ساعته شهری، تحویل حضوری یا باربری شهرستان"
              : lang === "tr"
              ? "Ev pastacıları ve profesyonel atölyeler için şeffaf son kullanma tarihi, hızlı kargo ve toptan indirim."
              : "For home bakers and commercial workshops — transparent expiry dates, 2-hour express or nationwide freight."}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/products"
              className="bg-white text-[#3B1D0E] hover:bg-brand-primarySoft font-extrabold px-5 py-2.5 rounded-lg text-xs md:text-sm transition"
            >
              {t("catalog")} ←
            </Link>
            <Link
              href="/affiliate"
              className="bg-white/15 hover:bg-white/25 border border-white/30 text-white font-bold px-5 py-2.5 rounded-lg text-xs md:text-sm transition"
            >
              🤝 {t("affiliate")}
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-3 text-6xl md:text-7xl select-none z-10">
          <span>🧁</span>
          <span>🥡</span>
          <span>🍫</span>
        </div>
      </section>

      {/* 3. Digikala 8 Quick-Access Icon Strip */}
      <section className="grid grid-cols-4 md:grid-cols-8 gap-3 py-3 mb-6 text-center">
        {[
          { icon: "🌾", label: "مواد اولیه", href: "/products?category=raw-materials", bg: "bg-dk-input" },
          { icon: "🥮", label: "انواع قالب", href: "/products?category=molds-pans", bg: "bg-dk-input" },
          { icon: "🥡", label: "ظروف کیک", href: "/products?category=plastic-packaging", bg: "bg-dk-input" },
          { icon: "⚖️", label: "ابزار قنادی", href: "/products?category=baking-tools", bg: "bg-dk-input" },
          { icon: "🟣", label: "خرید کارتنی", href: "/products?wholesale=1", bg: "bg-brand-proSoft" },
          { icon: "🚀", label: "ارسال ۲ ساعته", href: "/products?express=1", bg: "bg-brand-freshSoft" },
          { icon: "🤝", label: "همکاری در فروش", href: "/affiliate", bg: "bg-brand-primarySoft" },
          { icon: "📍", label: "نقشه نشان و بله", href: "/contact", bg: "bg-blue-50" },
        ].map((q, i) => (
          <Link key={i} href={q.href} className="flex flex-col items-center gap-1.5 group">
            <div
              className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl ${q.bg} border border-dk-borderLight flex items-center justify-center text-2xl group-hover:scale-105 transition`}
            >
              {q.icon}
            </div>
            <span className="text-[11px] font-bold text-dk-body">{q.label}</span>
          </Link>
        ))}
      </section>

      {/* 4. Digikala Signature AMAZING OFFER Horizontal Carousel (Saffron-Caramel) */}
      <section className="rounded-2xl bg-gradient-to-l from-[#D97218] to-[#B85B0B] p-4 mb-7">
        <div className="grid grid-cols-1 lg:grid-cols-[175px_1fr] gap-3 items-stretch">
          <div className="text-white flex lg:flex-col items-center justify-between lg:justify-center text-center p-2 gap-3">
            <div>
              <div className="flex items-center justify-center gap-1 text-lg md:text-xl font-extrabold leading-tight">
                <Flame className="w-5 h-5" />
                <span>{t("amazingTitle")}</span>
              </div>
              <div className="flex items-center justify-center gap-1 mt-3" dir="ltr">
                <span className="bg-white text-dk-high font-extrabold text-xs w-7 h-7 rounded-md flex items-center justify-center">
                  {pad(countdown.h)}
                </span>
                <span className="font-bold">:</span>
                <span className="bg-white text-dk-high font-extrabold text-xs w-7 h-7 rounded-md flex items-center justify-center">
                  {pad(countdown.m)}
                </span>
                <span className="font-bold">:</span>
                <span className="bg-white text-dk-high font-extrabold text-xs w-7 h-7 rounded-md flex items-center justify-center">
                  {pad(countdown.s)}
                </span>
              </div>
            </div>
            <Link
              href="/products?amazing=1"
              className="inline-flex items-center gap-1 text-xs font-extrabold hover:underline"
            >
              <span>{t("viewAll")}</span>
              <ChevronLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5">
            {amazing.slice(0, 5).map((item, idx) => {
              const price = Number(item.price);
              const old = item.compare_at_price ? Number(item.compare_at_price) : 0;
              const pct = old > price ? Math.round(((old - price) / old) * 100) : 0;
              const title = pickLang(item as unknown as Record<string, unknown>, "title", lang);
              return (
                <div
                  key={item.id}
                  className={`bg-white p-3 flex flex-col justify-between hover:shadow-lg transition ${
                    idx === 0 ? "rounded-r-xl" : ""
                  } ${idx === Math.min(amazing.length, 5) - 1 ? "rounded-l-xl" : ""}`}
                >
                  <Link href={`/product/${item.slug}`}>
                    <div className="h-28 bg-dk-page rounded-lg flex items-center justify-center text-5xl mb-2.5">
                      {item.emoji_visual}
                    </div>
                    <h3 className="text-xs font-bold text-dk-main line-clamp-2 min-h-[34px] mb-2">
                      {title}
                    </h3>
                  </Link>
                  <div>
                    <div className="flex items-center justify-between">
                      {pct > 0 ? (
                        <span className="bg-brand-primary text-white text-[11px] font-extrabold px-2 py-0.5 rounded-full">
                          {lang === "fa" ? `${pct.toLocaleString("fa-IR")}٪` : `${pct}%`}
                        </span>
                      ) : (
                        <span />
                      )}
                      <span className="text-sm font-extrabold text-dk-high">
                        {formatPrice(price, lang)}{" "}
                        <small className="text-[10px] font-semibold">{t("toman")}</small>
                      </span>
                    </div>
                    {old > price && (
                      <div className="text-left text-[11px] text-dk-hint line-through mt-0.5">
                        {formatPrice(old, lang)}
                      </div>
                    )}
                    <button
                      onClick={() =>
                        addToCart({
                          productId: item.id,
                          variantId: item.default_variant_id,
                          slug: item.slug,
                          title,
                          variantLabel: item.default_variant_label,
                          emoji: item.emoji_visual,
                          price,
                          wholesalePrice: item.wholesale_price ? Number(item.wholesale_price) : null,
                          wholesaleMinQty: item.wholesale_min_qty,
                          expiryDate: item.expiry_date,
                        })
                      }
                      className="mt-2.5 w-full bg-brand-primarySoft hover:bg-brand-primary hover:text-white text-brand-primaryDark font-bold text-[11px] py-1.5 rounded-lg transition"
                    >
                      + {t("addToCart")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Digikala 4 Promotional Category Tiles */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-7">
        {[
          { title: "مواد اولیه با تاریخ روز", sub: "آرد، خامه، شکلات و بریلو", emoji: "🌾", bg: "bg-[#FFF4E8]", href: "/products?category=raw-materials" },
          { title: "پخش عمده ظروف کیک", sub: "تکی، بسته ۵۰تایی و کارتن", emoji: "🥡", bg: "bg-[#E6FFFA]", href: "/products?category=plastic-packaging" },
          { title: "قالب‌های سیلیکونی و تفلون", sub: "تنوع کامل سایز و قطر", emoji: "🥮", bg: "bg-[#F3E8FF]", href: "/products?category=molds-pans" },
          { title: "ابزار و تم‌های مناسبتی", sub: "ماسوره، ترازو، شمع و تاپر", emoji: "🎂", bg: "bg-[#FEF2F2]", href: "/products?category=baking-tools" },
        ].map((b, i) => (
          <Link
            key={i}
            href={b.href}
            className={`${b.bg} border border-dk-border rounded-2xl p-4 flex items-center justify-between hover:shadow-md transition`}
          >
            <div>
              <div className="font-extrabold text-sm text-dk-high">{b.title}</div>
              <div className="text-xs text-dk-muted mt-1">{b.sub} ←</div>
            </div>
            <span className="text-4xl">{b.emoji}</span>
          </Link>
        ))}
      </section>

      {/* 6. Digikala Iconic Ranked Bestsellers Box (1 to 9) */}
      <section className="border border-dk-border rounded-2xl p-5 bg-white mb-7">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base md:text-lg font-extrabold text-dk-high flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-primary" />
            <span>{t("bestsellers")}</span>
          </h2>
          <Link href="/products?sort=bestseller" className="text-xs font-bold text-brand-fresh hover:underline">
            {t("viewAll")} ←
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bestsellers.slice(0, 9).map((item, idx) => (
            <Link
              key={item.id}
              href={`/product/${item.slug}`}
              className="flex items-center gap-3 pb-3 border-b border-dk-borderLight hover:bg-dk-page/60 rounded-lg p-1.5 transition"
            >
              <div className="w-16 h-16 bg-dk-page rounded-xl flex items-center justify-center text-3xl shrink-0">
                {item.emoji_visual}
              </div>
              <span className="text-2xl font-extrabold text-brand-fresh min-w-[26px] text-center">
                {lang === "fa" ? (idx + 1).toLocaleString("fa-IR") : idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-dk-main line-clamp-2">
                  {pickLang(item as unknown as Record<string, unknown>, "title", lang)}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs font-extrabold text-dk-high">
                    {formatPrice(item.price, lang)} {t("toman")}
                  </span>
                  <span className="text-[10.5px] text-dk-muted flex items-center gap-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    {item.rating_avg}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Affiliate & Direct Contact Banner (Features #2, #3, #14) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-purple-200 bg-brand-proSoft p-6 flex flex-col justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 bg-white text-brand-pro text-[11px] font-extrabold px-3 py-1 rounded-full mb-2">
              <Handshake className="w-3.5 h-3.5" />
              سیستم همکاری در فروش گسترش پلاستیک
            </span>
            <h3 className="text-lg font-extrabold text-dk-high mb-1">
              قناد، مربی شیرینی‌پزی یا بلاگر هستید؟ با معرفی مشتری پورسانت بگیرید!
            </h3>
            <p className="text-xs text-dk-body leading-relaxed">
              لینک و کد معرف اختصاصی خود را بسازید و از هر خرید مشتریانی که معرفی می‌کنید، به‌صورت خودکار ۵٪ تا ۸٪ پورسانت نقدی دریافت کنید.
            </p>
          </div>
          <div>
            <Link
              href="/affiliate"
              className="inline-block bg-brand-pro text-white font-extrabold text-xs px-5 py-2.5 rounded-lg hover:opacity-90"
            >
              دریافت رایگان لینک همکاری در فروش ←
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-teal-200 bg-brand-freshSoft p-6 flex flex-col justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1 bg-white text-brand-fresh text-[11px] font-extrabold px-3 py-1 rounded-full mb-2">
              <Truck className="w-3.5 h-3.5" />
              خرید حضوری، مشاوره تلفنی و مسیریابی با نشان و بله
            </span>
            <h3 className="text-lg font-extrabold text-dk-high mb-1">
              سوالی درباره خرید عمده، سایز قالب یا ثبت سفارش دارید؟
            </h3>
            <p className="text-xs text-dk-body leading-relaxed">
              مستقیم با واحد فروش تماس بگیرید یا با یک کلیک روی نقشه «نشان» تا درب مغازه گسترش پلاستیک مسیریابی کنید.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`tel:${(company?.sales_phone || "09123456789").replace(/[^0-9+]/g, "")}`}
              className="inline-flex items-center gap-1.5 bg-brand-fresh text-white font-extrabold text-xs px-4 py-2.5 rounded-lg"
              dir="ltr"
            >
              <Phone className="w-3.5 h-3.5" />
              {company?.sales_phone || "09123456789"}
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 bg-white border border-teal-300 text-brand-fresh font-extrabold text-xs px-4 py-2.5 rounded-lg"
            >
              📍 نقشه نشان و پیام‌رسان بله
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
