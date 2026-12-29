"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ExternalLink, Package, ChevronLeft } from "lucide-react";
import { useStore, BrandItem } from "@/components/StoreProvider";
import { formatPrice, pickLang } from "@/lib/i18n";
import { getProductImage } from "@/lib/productImages";

interface BrandProduct {
  id: number;
  slug: string;
  title_fa: string;
  title_tr: string;
  title_en: string;
  price: string;
  compare_at_price: string | null;
  category_fa: string;
  express_tabriz?: boolean;
}

export default function BrandDetailPage() {
  const params = useParams<{ slug: string }>();
  const { lang, t } = useStore();
  const [brand, setBrand] = useState<BrandItem | null>(null);
  const [products, setProducts] = useState<BrandProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.slug) return;
    setLoading(true);
    fetch(`/api/brands?slug=${encodeURIComponent(params.slug)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.brand) {
          setBrand(d.brand);
          setProducts(d.products || []);
        }
      })
      .finally(() => setLoading(false));
  }, [params?.slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-12 text-center text-sm text-light-on-surface-variant">
        در حال بارگذاری صفحه برند...
      </div>
    );
  }

  if (!brand) {
    return (
      <div className="max-w-7xl mx-auto p-12 text-center space-y-3">
        <div className="font-extrabold text-base text-light-on-surface">برند مورد نظر یافت نشد.</div>
        <Link href="/products" className="inline-block bg-light-primary text-white px-5 py-2 rounded-lg text-xs font-bold">
          مشاهده همه محصولات
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 space-y-6">
      <nav className="flex items-center gap-2 text-xs text-light-on-surface-variant">
        <Link href="/" className="hover:text-light-primary">گسترش پلاستیک</Link>
        <span>/</span>
        <span>برندها</span>
        <span>/</span>
        <span className="text-light-on-surface font-bold">{brand.name_fa}</span>
      </nav>

      {/* Brand Header Card */}
      <section className="bg-light-surface border border-light-outline-variant rounded-2xl p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div className="w-24 h-24 rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-low shrink-0 flex items-center justify-center">
          {brand.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logo_url} alt={brand.name_fa} className="w-full h-full object-cover" />
          ) : (
            <span className="text-2xl font-extrabold text-light-primary">{brand.name_fa.slice(0, 2)}</span>
          )}
        </div>

        <div className="flex-1 text-center sm:text-right space-y-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
            <h1 className="text-2xl font-extrabold text-light-on-surface">{brand.name_fa}</h1>
            {brand.website_url && (
              <a
                href={brand.website_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-light-primary border border-light-primary/30 bg-saffron-tint px-3 py-1.5 rounded-lg hover:opacity-90"
              >
                <span>وب‌سایت رسمی برند</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
          <p className="text-sm text-light-on-surface-variant leading-7">
            {brand.description_fa || `محصولات اصل و تضمین‌شده برند ${brand.name_fa} در فروشگاه آنلاین گسترش پلاستیک.`}
          </p>
        </div>
      </section>

      {/* Brand Products Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-light-on-surface flex items-center gap-2">
            <Package className="w-5 h-5 text-light-primary" />
            <span>محصولات برند {brand.name_fa} ({products.length} کالا)</span>
          </h2>
          <Link href="/products" className="text-xs font-bold text-light-tertiary hover:underline flex items-center gap-0.5">
            <span>همه محصولات فروشگاه</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="bg-light-surface-low border border-light-outline-variant rounded-xl p-10 text-center text-xs text-light-on-surface-variant">
            هم‌اکنون کالایی برای این برند ثبت نشده است. از پنل ادمین می‌توانید کالاهای جدید به این برند متصل کنید.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {products.map((p) => {
              const title = pickLang(p as unknown as Record<string, unknown>, "title", lang);
              const price = Number(p.price);
              const old = p.compare_at_price ? Number(p.compare_at_price) : 0;
              const pct = old > price ? Math.round(((old - price) / old) * 100) : 0;

              return (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className="bg-light-surface border border-light-outline-variant rounded-xl p-3 flex flex-col justify-between gap-2.5 hover:border-light-primary transition group"
                >
                  <div className="space-y-2">
                    <div className="w-full h-36 rounded-lg overflow-hidden bg-light-surface-low">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getProductImage(p.slug, p.title_fa, p.category_fa)}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <h3 className="text-xs font-bold text-light-on-surface leading-5 line-clamp-2 group-hover:text-light-primary">
                      {title}
                    </h3>
                  </div>

                  <div className="pt-2 border-t border-light-outline-variant flex items-end justify-between">
                    {pct > 0 ? (
                      <span className="bg-saffron-caramel text-white px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums">
                        {pct}٪
                      </span>
                    ) : (
                      <span className="text-[10px] text-light-tertiary font-bold">موجود</span>
                    )}
                    <div className="flex flex-col items-end">
                      <span className="text-xs font-extrabold text-light-on-surface tabular-nums">
                        {formatPrice(price)} {t("toman")}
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
        )}
      </section>
    </div>
  );
}
