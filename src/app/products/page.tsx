"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, pickLang } from "@/lib/i18n";
import { getProductImage } from "@/lib/productImages";

interface ProductRow {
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

function ProductsContent() {
  const searchParams = useSearchParams();
  const { lang, t, categories, addToCart } = useStore();

  const [items, setItems] = useState<ProductRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [brand, setBrand] = useState("");
  const [inStock, setInStock] = useState(true);
  const [express, setExpress] = useState(searchParams.get("express") === "1");
  const [amazing, setAmazing] = useState(searchParams.get("amazing") === "1");
  const [wholesaleOnly, setWholesaleOnly] = useState(searchParams.get("wholesale") === "1");
  const [sort, setSort] = useState(searchParams.get("sort") || "bestseller");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setCategory(searchParams.get("category") || "");
    setExpress(searchParams.get("express") === "1");
    setAmazing(searchParams.get("amazing") === "1");
    setWholesaleOnly(searchParams.get("wholesale") === "1");
    setSort(searchParams.get("sort") || "bestseller");
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const sp = new URLSearchParams({ sort, page: String(page), limit: "12" });
    if (q.trim()) sp.set("q", q.trim());
    if (category) sp.set("category", category);
    if (inStock) sp.set("inStock", "1");
    if (express) sp.set("express", "1");
    if (amazing) sp.set("amazing", "1");
    if (wholesaleOnly) sp.set("wholesale", "1");

    fetch(`/api/products?${sp.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        let rows: ProductRow[] = d.items || [];
        if (brand) {
          rows = rows.filter((r) => (r.brand || "").toLowerCase().includes(brand.toLowerCase()));
        }
        setItems(rows);
        setTotal(brand ? rows.length : d.total || 0);
      })
      .finally(() => setLoading(false));
  }, [q, category, brand, inStock, express, amazing, wholesaleOnly, sort, page]);

  const parents = categories.filter((c) => !c.parent_id);
  const totalPages = Math.max(1, Math.ceil(total / 12));

  const resetAll = () => {
    setQ("");
    setCategory("");
    setBrand("");
    setInStock(true);
    setExpress(false);
    setAmazing(false);
    setWholesaleOnly(false);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-5 space-y-5">
      {/* Stitch Breadcrumb & Warehouse Count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-light-on-surface-variant">
        <nav className="flex items-center gap-2">
          <Link href="/" className="hover:text-light-primary">گسترش پلاستیک</Link>
          <span>/</span>
          <span className="text-light-on-surface font-bold">همه محصولات قنادی و بسته‌بندی</span>
        </nav>
        <span className="tabular-nums">۱۰,۴۲۰ کالا قابل عرضه در انبار (نمایش {total} مورد منطبق)</span>
      </div>

      {/* Stitch 2-Column PLP Layout (_4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right Sidebar Filters */}
        <aside className="lg:col-span-3 bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-5 lg:sticky lg:top-32">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <h1 className="font-extrabold text-base text-light-on-surface flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-light-primary" />
              فیلترها
            </h1>
            <button onClick={resetAll} className="text-xs font-bold text-light-primary hover:underline">
              حذف فیلترها
            </button>
          </div>

          {/* Toggles */}
          <div className="flex flex-col gap-3.5 border-b border-light-outline-variant pb-5 text-sm">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-light-on-surface">فقط کالاهای موجود</span>
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => { setInStock(e.target.checked); setPage(1); }}
                className="w-4 h-4 accent-light-primary rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-light-on-surface">ارسال فوری ۲ ساعته</span>
              <input
                type="checkbox"
                checked={express}
                onChange={(e) => { setExpress(e.target.checked); setPage(1); }}
                className="w-4 h-4 accent-light-tertiary rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-light-on-surface">تخفیف شگفت‌انگیز</span>
              <input
                type="checkbox"
                checked={amazing}
                onChange={(e) => { setAmazing(e.target.checked); setPage(1); }}
                className="w-4 h-4 accent-saffron-caramel rounded"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-club-violet font-bold">قیمت کارتنی باشگاه قناد</span>
              <input
                type="checkbox"
                checked={wholesaleOnly}
                onChange={(e) => { setWholesaleOnly(e.target.checked); setPage(1); }}
                className="w-4 h-4 accent-club-violet rounded"
              />
            </label>
          </div>

          {/* Category Filter */}
          <div className="flex flex-col gap-2.5 border-b border-light-outline-variant pb-5">
            <h2 className="font-bold text-sm text-light-on-surface">دسته‌بندی</h2>
            <button
              onClick={() => { setCategory(""); setPage(1); }}
              className={`text-right text-xs py-1 px-2 rounded-lg ${
                category === "" ? "bg-saffron-tint text-light-primary font-bold" : "text-light-on-surface-variant hover:bg-light-surface-low"
              }`}
            >
              همه دسته‌بندی‌ها
            </button>
            {parents.map((p) => (
              <button
                key={p.id}
                onClick={() => { setCategory(p.slug); setPage(1); }}
                className={`text-right text-xs py-1 px-2 rounded-lg flex items-center gap-1.5 ${
                  category === p.slug ? "bg-saffron-tint text-light-primary font-bold" : "text-light-on-surface-variant hover:bg-light-surface-low"
                }`}
              >
                <span>{p.icon}</span>
                <span>{pickLang(p as unknown as Record<string, unknown>, "name", lang)}</span>
              </button>
            ))}
          </div>

          {/* Brand Filter */}
          <div className="flex flex-col gap-2">
            <h2 className="font-bold text-sm text-light-on-surface">برندهای منتخب</h2>
            {["", "کارات", "گسترش پلاستیک", "بنسروپ", "کولهاس"].map((b) => (
              <label key={b || "all"} className="flex items-center gap-2 cursor-pointer text-xs text-light-on-surface">
                <input
                  type="radio"
                  name="brand-filter"
                  checked={brand === b}
                  onChange={() => { setBrand(b); setPage(1); }}
                  className="accent-light-primary"
                />
                <span>{b || "همه برندها"}</span>
              </label>
            ))}
          </div>
        </aside>

        {/* Left Main Grid + Sort Bar */}
        <section className="lg:col-span-9 flex flex-col gap-4">
          {/* Stitch Digikala Sort Bar */}
          <div className="bg-light-surface border border-light-outline-variant rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 text-light-on-surface font-bold">
                <ArrowUpDown className="w-4 h-4" />
                <span>مرتب‌سازی:</span>
              </div>
              {[
                { id: "bestseller", label: "پرفروش‌ترین" },
                { id: "newest", label: "جدیدترین" },
                { id: "price_asc", label: "ارزان‌ترین" },
                { id: "price_desc", label: "گران‌ترین" },
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => { setSort(s.id); setPage(1); }}
                  className={
                    sort === s.id
                      ? "font-extrabold text-light-primary"
                      : "text-light-on-surface-variant hover:text-light-primary"
                  }
                >
                  {s.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-light-on-surface-variant tabular-nums">نمایش {items.length} کالا</span>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 bg-light-surface-low rounded-xl border border-light-outline-variant animate-pulse" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="bg-light-surface border border-light-outline-variant rounded-xl p-12 text-center space-y-3">
              <div className="text-sm font-bold text-light-on-surface">محصولی با فیلترهای انتخابی یافت نشد.</div>
              <button
                onClick={resetAll}
                className="bg-light-primary text-light-on-primary px-5 py-2 rounded-lg text-xs font-bold"
              >
                پاک کردن فیلترها
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
              {items.map((p) => {
                const title = pickLang(p as unknown as Record<string, unknown>, "title", lang);
                const price = Number(p.price);
                const old = p.compare_at_price ? Number(p.compare_at_price) : 0;
                const pct = old > price ? Math.round(((old - price) / old) * 100) : 0;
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
                        {pct > 0 && (
                          <span className="absolute top-2 right-2 bg-saffron-caramel text-on-saffron-caramel px-2.5 py-0.5 rounded-full text-xs font-extrabold tabular-nums">
                            {pct}٪
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-xs font-bold ${
                          p.wholesale_price ? "text-club-violet" : "text-light-tertiary"
                        }`}
                      >
                        {p.express_today
                          ? "گواهی فودگرید + ارسال ۲ ساعته"
                          : p.wholesale_price
                          ? "تخفیف پلکانی باشگاه قنادان"
                          : "موجود در انبار گسترش پلاستیک"}
                      </span>
                      <h3 className="text-sm font-bold text-light-on-surface leading-6 line-clamp-2 group-hover:text-light-primary">
                        {title}
                      </h3>
                    </Link>

                    <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                      <div className="flex flex-col">
                        <span className="text-sm font-extrabold text-light-on-surface tabular-nums">
                          {formatPrice(price)} {t("toman")}
                        </span>
                        {old > price && (
                          <span className="text-[11px] text-light-on-surface-variant line-through tabular-nums">
                            {formatPrice(old)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            productId: p.id,
                            variantId: p.default_variant_id,
                            slug: p.slug,
                            title,
                            variantLabel: p.default_variant_label || "استاندارد",
                            emoji: p.emoji_visual || "🧁",
                            price,
                            wholesalePrice: p.wholesale_price ? Number(p.wholesale_price) : null,
                            wholesaleMinQty: p.wholesale_min_qty || 5,
                          })
                        }
                        className="bg-light-primary text-light-on-primary px-4 py-1.5 rounded-lg text-xs font-bold hover:opacity-90 transition"
                      >
                        افزودن
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-3">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-2 rounded-lg border border-light-outline-variant disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-light-on-surface px-3">
                صفحه {page} از {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-2 rounded-lg border border-light-outline-variant disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto p-10 text-center text-sm text-light-on-surface-variant">در حال بارگذاری محصولات...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
