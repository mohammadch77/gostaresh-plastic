"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, ArrowUpDown, Star } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, pickLang } from "@/lib/i18n";

interface CatalogItem {
  id: number;
  sku: string;
  slug: string;
  title_fa: string;
  title_tr: string;
  title_en: string;
  emoji_visual: string;
  expiry_date?: string | null;
  low_stock_threshold: number;
  express_today: boolean;
  rating_avg: string;
  default_variant_id: number;
  default_variant_label: string;
  price: string;
  compare_at_price?: string | null;
  wholesale_price?: string | null;
  wholesale_min_qty?: number;
  stock: number;
}

function ProductsContent() {
  const sp = useSearchParams();
  const { lang, t, categories, addToCart } = useStore();

  const [category, setCategory] = useState(sp.get("category") || "all");
  const [q, setQ] = useState(sp.get("q") || "");
  const [inStock, setInStock] = useState(false);
  const [express, setExpress] = useState(sp.get("express") === "1");
  const [wholesale, setWholesale] = useState(sp.get("wholesale") === "1");
  const [amazing, setAmazing] = useState(sp.get("amazing") === "1");
  const [sort, setSort] = useState(sp.get("sort") || "bestseller");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<CatalogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(sp.get("category") || "all");
    setQ(sp.get("q") || "");
    setExpress(sp.get("express") === "1");
    setWholesale(sp.get("wholesale") === "1");
    setAmazing(sp.get("amazing") === "1");
    setSort(sp.get("sort") || "bestseller");
    setPage(1);
  }, [sp]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category && category !== "all") params.set("category", category);
    if (inStock) params.set("inStock", "1");
    if (express) params.set("express", "1");
    if (wholesale) params.set("wholesale", "1");
    if (amazing) params.set("amazing", "1");
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", "20");

    fetch(`/api/products?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        setTotal(d.total || 0);
        setTotalPages(d.totalPages || 1);
      })
      .finally(() => setLoading(false));
  }, [q, category, inStock, express, wholesale, amazing, sort, page]);

  const parents = categories.filter((c) => !c.parent_id);

  return (
    <div className="max-w-[1336px] mx-auto px-3 md:px-4 py-5">
      <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-5">
        {/* Digikala Right Filter Sidebar */}
        <aside className="border border-dk-border rounded-xl p-4 bg-white h-fit lg:sticky lg:top-32">
          <div className="flex items-center justify-between pb-3 border-b border-dk-borderLight mb-2">
            <span className="font-extrabold text-sm flex items-center gap-1.5 text-dk-high">
              <SlidersHorizontal className="w-4 h-4" />
              فیلترها
            </span>
            <button
              onClick={() => {
                setCategory("all");
                setQ("");
                setInStock(false);
                setExpress(false);
                setWholesale(false);
                setAmazing(false);
              }}
              className="text-xs font-bold text-brand-fresh hover:underline"
            >
              حذف فیلترها
            </button>
          </div>

          {/* Toggle Switches */}
          {[
            { label: "فقط کالاهای موجود", val: inStock, set: setInStock },
            { label: "🚀 ارسال فوری امروز", val: express, set: setExpress },
            { label: "🟣 دارای قیمت پلکانی همکار", val: wholesale, set: setWholesale },
            { label: "🔥 فقط پیشنهاد شگفت‌انگیز", val: amazing, set: setAmazing },
          ].map((sw, idx) => (
            <div
              key={idx}
              onClick={() => {
                sw.set(!sw.val);
                setPage(1);
              }}
              className="flex items-center justify-between py-3 border-b border-dk-borderLight cursor-pointer text-xs font-bold text-dk-main"
            >
              <span>{sw.label}</span>
              <span
                className={`w-10 h-5 rounded-full relative transition ${
                  sw.val ? "bg-brand-fresh" : "bg-slate-300"
                }`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full bg-white absolute top-[3px] transition-all ${
                    sw.val ? "left-[3px]" : "right-[3px]"
                  }`}
                />
              </span>
            </div>
          ))}

          {/* Category List */}
          <div className="pt-3">
            <div className="text-xs font-extrabold text-dk-high mb-2">دسته‌بندی تخصصی</div>
            <div className="space-y-1">
              <button
                onClick={() => {
                  setCategory("all");
                  setPage(1);
                }}
                className={`w-full text-right px-2.5 py-1.5 rounded-lg text-xs font-bold ${
                  category === "all" ? "bg-brand-primarySoft text-brand-primaryDark" : "text-dk-body hover:bg-dk-page"
                }`}
              >
                ✨ همه دسته‌بندی‌ها
              </button>
              {parents.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setCategory(p.slug);
                    setPage(1);
                  }}
                  className={`w-full text-right px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 ${
                    category === p.slug
                      ? "bg-brand-primarySoft text-brand-primaryDark"
                      : "text-dk-body hover:bg-dk-page"
                  }`}
                >
                  <span>{p.icon}</span>
                  <span>{pickLang(p as unknown as Record<string, unknown>, "name", lang)}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main PLP Area */}
        <div>
          {/* Digikala Sort Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-dk-border text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-extrabold text-dk-high flex items-center gap-1">
                <ArrowUpDown className="w-4 h-4" />
                مرتب‌سازی:
              </span>
              {[
                ["bestseller", "پرفروش‌ترین"],
                ["newest", "جدیدترین"],
                ["cheapest", "ارزان‌ترین"],
                ["expensive", "گران‌ترین"],
                ["discount", "بیشترین تخفیف"],
              ].map(([key, lbl]) => (
                <button
                  key={key}
                  onClick={() => setSort(key)}
                  className={`font-bold transition ${
                    sort === key ? "text-brand-primary" : "text-dk-muted hover:text-dk-high"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <span className="text-dk-muted font-bold">
              {formatPrice(total, lang)} کالا
            </span>
          </div>

          {/* Hairline 1px Digikala Product Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 py-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-72 rounded-xl bg-dk-input animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 text-dk-muted">
              <div className="text-5xl mb-3">🔍</div>
              <div className="font-bold text-sm">کالایی با این فیلترها یافت نشد</div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 border-r border-dk-borderLight">
              {items.map((item) => {
                const price = Number(item.price);
                const old = item.compare_at_price ? Number(item.compare_at_price) : 0;
                const pct = old > price ? Math.round(((old - price) / old) * 100) : 0;
                const title = pickLang(item as unknown as Record<string, unknown>, "title", lang);
                return (
                  <div
                    key={item.id}
                    className="border-l border-b border-dk-borderLight p-4 bg-white hover:shadow-[0_4px_20px_rgba(0,0,0,0.08)] hover:z-10 transition flex flex-col justify-between"
                  >
                    <Link href={`/product/${item.slug}`}>
                      <div className="h-36 flex items-center justify-center text-6xl mb-3 bg-dk-page/50 rounded-xl">
                        {item.emoji_visual}
                      </div>
                      <h3 className="text-xs font-bold text-dk-main leading-6 line-clamp-2 min-h-[44px] mb-2">
                        {title}
                      </h3>
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        {item.stock <= item.low_stock_threshold && item.stock > 0 ? (
                          <span className="text-red-600 font-bold">
                            🔥 تنها {formatPrice(item.stock, lang)} عدد مانده
                          </span>
                        ) : item.stock === 0 ? (
                          <span className="text-dk-muted font-bold">{t("outOfStock")}</span>
                        ) : (
                          <span className="text-brand-fresh font-bold">🚀 {t("expressToday")}</span>
                        )}
                        <span className="flex items-center gap-0.5 text-dk-body font-bold">
                          {item.rating_avg}
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        </span>
                      </div>
                      {item.wholesale_price && (
                        <div className="text-[10.5px] text-brand-pro font-bold mb-2">
                          🟣 قیمت همکار: {formatPrice(item.wholesale_price, lang)} {t("toman")}
                        </div>
                      )}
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
                          <small className="text-[10px]">{t("toman")}</small>
                        </span>
                      </div>
                      {old > price && (
                        <div className="text-left text-[11px] text-dk-hint line-through">
                          {formatPrice(old, lang)}
                        </div>
                      )}
                      <button
                        disabled={item.stock === 0}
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
                        className="mt-3 w-full bg-brand-primarySoft hover:bg-brand-primary hover:text-white text-brand-primaryDark disabled:opacity-40 font-bold text-xs py-2 rounded-lg transition"
                      >
                        + {t("addToCart")}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination (scales to 10,000+ SKUs) */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: Math.min(totalPages, 10) }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-lg text-xs font-extrabold border ${
                    page === i + 1
                      ? "bg-brand-primary text-white border-brand-primary"
                      : "bg-white border-dk-border text-dk-body"
                  }`}
                >
                  {formatPrice(i + 1, lang)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-dk-muted">در حال بارگذاری کاتالوگ...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
