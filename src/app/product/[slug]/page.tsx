"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Heart,
  Share2,
  QrCode,
  ShieldCheck,
  Truck,
  Store,
  Star,
  Calendar,
  X,
  Printer,
  Send,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, pickLang } from "@/lib/i18n";

interface Variant {
  id: number;
  variant_sku: string;
  label_fa: string;
  label_tr: string;
  label_en: string;
  weight_grams: number;
  price: string;
  compare_at_price: string | null;
  wholesale_price: string | null;
  wholesale_min_qty: number;
  stock: number;
}

interface ProductDetail {
  id: number;
  sku: string;
  slug: string;
  brand: string;
  title_fa: string;
  title_tr: string;
  title_en: string;
  subtitle_en: string;
  description_fa: string;
  description_tr: string;
  description_en: string;
  usage_guide_fa: string;
  emoji_visual: string;
  specs_json: Record<string, string>;
  is_perishable: boolean;
  expiry_date_str: string | null;
  express_today: boolean;
  rating_avg: string;
  review_count: number;
  category_slug: string;
  category_fa: string;
}

interface ReviewItem {
  id: number;
  author_name: string;
  rating: number;
  comment: string;
  is_question: boolean;
  admin_reply: string;
  created_at: string;
}

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const { lang, t, addToCart, showToast, company } = useStore();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [complementary, setComplementary] = useState<
    Array<{ id: number; slug: string; title_fa: string; emoji_visual: string; price: string; default_variant_id: number; default_variant_label: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [qrOpen, setQrOpen] = useState(false);

  // Review form
  const [revName, setRevName] = useState("");
  const [revComment, setRevComment] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revIsQ, setRevIsQ] = useState(false);

  useEffect(() => {
    if (!params?.slug) return;
    setLoading(true);
    fetch(`/api/products/${encodeURIComponent(params.slug)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.product) {
          setProduct(d.product);
          setVariants(d.variants || []);
          setSelectedVariant((d.variants && d.variants[0]) || null);
          setReviews(d.reviews || []);
          setComplementary(d.complementary || []);
        }
      })
      .finally(() => setLoading(false));
  }, [params?.slug]);

  if (loading) {
    return <div className="max-w-[1336px] mx-auto p-10 text-center text-sm text-dk-muted">در حال بارگذاری مشخصات کالا...</div>;
  }
  if (!product || !selectedVariant) {
    return <div className="max-w-[1336px] mx-auto p-10 text-center font-bold">محصول مورد نظر یافت نشد.</div>;
  }

  const title = pickLang(product as unknown as Record<string, unknown>, "title", lang);
  const desc = pickLang(product as unknown as Record<string, unknown>, "description", lang);
  const price = Number(selectedVariant.price);
  const old = selectedVariant.compare_at_price ? Number(selectedVariant.compare_at_price) : 0;
  const pct = old > price ? Math.round(((old - price) / old) * 100) : 0;
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  function handleAdd() {
    if (!product || !selectedVariant) return;
    addToCart({
      productId: product.id,
      variantId: selectedVariant.id,
      slug: product.slug,
      title,
      variantLabel: pickLang(selectedVariant as unknown as Record<string, unknown>, "label", lang),
      emoji: product.emoji_visual,
      price,
      wholesalePrice: selectedVariant.wholesale_price ? Number(selectedVariant.wholesale_price) : null,
      wholesaleMinQty: selectedVariant.wholesale_min_qty,
      expiryDate: product.expiry_date_str,
    });
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!product) return;
    const r = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        authorName: revName || "مشتری گسترش پلاستیک",
        rating: revRating,
        comment: revComment,
        isQuestion: revIsQ,
      }),
    });
    const d = await r.json();
    if (d.ok && d.review) {
      setReviews((prev) => [d.review, ...prev]);
      setRevComment("");
      showToast("دیدگاه شما با موفقیت ثبت شد");
    }
  }

  return (
    <div className="max-w-[1336px] mx-auto px-3 md:px-4 py-5 pb-24 md:pb-10">
      {/* Breadcrumb */}
      <div className="text-xs text-dk-muted mb-4 flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-brand-primary">{t("brand")}</Link>
        <span>/</span>
        <Link href={`/products?category=${product.category_slug || "all"}`} className="hover:text-brand-primary">
          {product.category_fa}
        </Link>
        <span>/</span>
        <span className="text-dk-body font-bold">{title}</span>
      </div>

      {/* Digikala Iconic 3-Column PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr_320px] gap-6">
        {/* Column 1: Vertical Action Toolbar + Gallery */}
        <div>
          <div className="flex gap-3">
            <div className="flex flex-col gap-3 pt-1 text-dk-body">
              <button
                onClick={() => showToast("به لیست علاقه‌مندی‌ها اضافه شد")}
                className="p-2 rounded-lg hover:bg-dk-page"
                title="علاقه‌مندی"
              >
                <Heart className="w-5 h-5" />
              </button>
              <button
                onClick={() => {
                  if (navigator.clipboard) navigator.clipboard.writeText(currentUrl);
                  showToast("لینک کالا کپی شد");
                }}
                className="p-2 rounded-lg hover:bg-dk-page"
                title="اشتراک‌گذاری"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setQrOpen(true)}
                className="p-2 rounded-lg bg-brand-primarySoft text-brand-primaryDark hover:bg-brand-primary hover:text-white transition"
                title="ساخت و چاپ کیوآرکد (QR Code) کالا"
              >
                <QrCode className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 h-72 bg-dk-page border border-dk-border rounded-2xl flex flex-col items-center justify-center relative">
              {product.expiry_date_str && (
                <span className="absolute top-3 right-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {t("expiryLabel")}: {product.expiry_date_str}
                </span>
              )}
              <span className="text-8xl">{product.emoji_visual}</span>
              <span className="text-[11px] text-dk-muted mt-3">کد کالا: {product.sku}</span>
            </div>
          </div>

          {/* Quick Share in Bale & QR Code Trigger */}
          <div className="flex gap-2 mt-3 pr-11">
            <button
              onClick={() => setQrOpen(true)}
              className="flex-1 border border-dk-border rounded-lg py-2 text-xs font-bold text-dk-body hover:bg-dk-page flex items-center justify-center gap-1.5"
            >
              <QrCode className="w-4 h-4 text-brand-primary" />
              {t("qrCode")}
            </button>
            <a
              href={company?.bale_channel_url || "https://ble.ir/gostareshplastic"}
              target="_blank"
              rel="noreferrer"
              className="flex-1 border border-teal-200 bg-brand-freshSoft rounded-lg py-2 text-xs font-bold text-brand-fresh flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {t("shareBale")}
            </a>
          </div>
        </div>

        {/* Column 2: Product Info, Variants, Specs, Pro Club Box */}
        <div>
          <div className="text-xs font-extrabold text-brand-fresh mb-1">
            {product.brand} • {product.sku}
          </div>
          <h1 className="text-lg md:text-xl font-extrabold text-dk-high leading-snug mb-1">
            {title}
          </h1>
          {product.subtitle_en && (
            <div className="text-[11px] text-dk-hint pb-3 mb-3 border-b border-dk-borderLight" dir="ltr">
              {product.subtitle_en}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs mb-4">
            <span className="flex items-center gap-1 font-extrabold">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              {product.rating_avg}
            </span>
            <span className="text-brand-fresh font-bold">{formatPrice(reviews.length, lang)} دیدگاه</span>
            <span className="text-emerald-700 font-bold">👍 ۹۶٪ پیشنهاد خرید داده‌اند</span>
          </div>

          {/* Variant Selector Chips (Weight / Size / Pack / Carton) */}
          <div className="mb-5">
            <div className="text-xs font-extrabold text-dk-high mb-2">
              انتخاب وزن / سایز / بسته‌بندی:
            </div>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => {
                const active = v.id === selectedVariant.id;
                return (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border transition ${
                      active
                        ? "border-2 border-brand-primary bg-brand-primarySoft text-brand-primaryDark"
                        : "border-dk-border bg-white text-dk-body hover:border-dk-muted"
                    }`}
                  >
                    {active ? "✓ " : ""}
                    {pickLang(v as unknown as Record<string, unknown>, "label", lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grey Digikala Attribute Grid */}
          {product.specs_json && Object.keys(product.specs_json).length > 0 && (
            <div className="mb-5">
              <div className="text-xs font-extrabold text-dk-high mb-2">ویژگی‌های کالا</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.entries(product.specs_json).map(([k, val]) => (
                  <div key={k} className="bg-dk-input rounded-lg p-2.5">
                    <div className="text-[10.5px] text-dk-muted">{k}</div>
                    <div className="text-xs font-extrabold text-dk-main mt-0.5">{val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tiered Wholesale Box (DigiPlus-equivalent Pro Bakers Club) */}
          {selectedVariant.wholesale_price && (
            <div className="rounded-xl border border-purple-200 bg-brand-proSoft p-3.5 mb-5">
              <div className="font-extrabold text-xs text-brand-pro mb-1">
                🟣 ویژه باشگاه همکاران قناد و خرید تعدادی
              </div>
              <div className="text-xs text-dk-body leading-6">
                با خرید <strong>{formatPrice(selectedVariant.wholesale_min_qty, lang)} عدد یا بیشتر</strong> از این تنوع، قیمت هر واحد به‌صورت خودکار به{" "}
                <strong className="text-brand-pro">
                  {formatPrice(selectedVariant.wholesale_price, lang)} {t("toman")}
                </strong>{" "}
                کاهش می‌یابد!
              </div>
            </div>
          )}

          {/* Editable Description & Usage Guide */}
          <div className="space-y-3 text-xs text-dk-body leading-7 border-t border-dk-borderLight pt-4">
            <div>
              <h3 className="font-extrabold text-sm text-dk-high mb-1">توضیحات تخصصی کالا</h3>
              <p>{desc}</p>
            </div>
            {product.usage_guide_fa && (
              <div className="bg-dk-page rounded-xl p-3 border border-dk-borderLight">
                <strong className="text-dk-high">💡 راهنمای مصرف و نگهداری: </strong>
                {product.usage_guide_fa}
              </div>
            )}
          </div>
        </div>

        {/* Column 3: Digikala Sticky Grey Buy Box (#F7F7F8) */}
        <aside className="bg-dk-buybox border border-dk-border rounded-xl p-4 h-fit lg:sticky lg:top-32 space-y-3 text-xs">
          <div className="font-extrabold text-sm text-dk-high">فروشنده</div>
          <div className="pb-3 border-b border-dk-border">
            <div className="flex items-center gap-2 font-extrabold text-dk-high">
              <Store className="w-4 h-4 text-brand-primary" />
              <span>فروشگاه مرکزی گسترش پلاستیک</span>
            </div>
            <div className="text-[11px] text-dk-muted mt-1">
              عملکرد <strong className="text-emerald-600">عالی</strong> | ۱۰۰٪ رضایت خریداران
            </div>
          </div>

          <div className="pb-3 border-b border-dk-border flex items-center gap-2 text-dk-body">
            <ShieldCheck className="w-4 h-4 text-brand-fresh shrink-0" />
            <span>تضمین اصالت، بهداشت و سلامت فیزیکی کالا</span>
          </div>

          <div className="pb-3 border-b border-dk-border space-y-1.5">
            <div className="font-extrabold text-brand-fresh">
              {selectedVariant.stock > 0 ? `📦 ${t("inStock")}` : t("outOfStock")}
            </div>
            <div className="text-[11px] text-dk-muted flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-brand-primary" />
              <span>تحویل حضوری، پیک ۲ ساعته شهری یا تیپاکس و باربری</span>
            </div>
            <div className="text-[11px] text-dk-muted">
              وزن بسته‌بندی: {formatPrice(selectedVariant.weight_grams, lang)} گرم
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              {pct > 0 ? (
                <span className="bg-brand-primary text-white text-xs font-extrabold px-2.5 py-0.5 rounded-full">
                  {lang === "fa" ? `${pct.toLocaleString("fa-IR")}٪` : `${pct}%`}
                </span>
              ) : (
                <span />
              )}
              <div className="text-left">
                {old > price && (
                  <div className="text-xs text-dk-hint line-through">{formatPrice(old, lang)}</div>
                )}
                <div className="text-xl font-extrabold text-dk-high">
                  {formatPrice(price, lang)} <small className="text-xs">{t("toman")}</small>
                </div>
              </div>
            </div>

            <button
              disabled={selectedVariant.stock === 0}
              onClick={handleAdd}
              className="mt-3 w-full bg-brand-primary hover:bg-brand-primaryDark disabled:opacity-40 text-white font-extrabold py-3 rounded-lg text-sm transition"
            >
              {t("addToCart")}
            </button>
          </div>
        </aside>
      </div>

      {/* Complementary Cross-Sell Products (Feature #23) */}
      {complementary.length > 0 && (
        <section className="mt-10 border border-dk-border rounded-2xl p-5">
          <h2 className="text-base font-extrabold text-dk-high mb-4">
            🎁 پیشنهاد هوشمند اجناس مکمل در کنار این خرید
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {complementary.map((c) => (
              <div key={c.id} className="border border-dk-borderLight rounded-xl p-3 flex flex-col justify-between">
                <Link href={`/product/${c.slug}`}>
                  <div className="h-24 bg-dk-page rounded-lg flex items-center justify-center text-4xl mb-2">
                    {c.emoji_visual}
                  </div>
                  <div className="text-xs font-bold text-dk-main line-clamp-2 mb-2">{c.title_fa}</div>
                </Link>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold">{formatPrice(c.price, lang)} ت</span>
                  <button
                    onClick={() =>
                      addToCart({
                        productId: c.id,
                        variantId: c.default_variant_id,
                        slug: c.slug,
                        title: c.title_fa,
                        variantLabel: c.default_variant_label,
                        emoji: c.emoji_visual,
                        price: Number(c.price),
                      })
                    }
                    className="bg-brand-primary text-white text-xs font-bold px-2.5 py-1 rounded-lg"
                  >
                    + افزودن
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reviews & Q&A Section (Feature #29) */}
      <section className="mt-8 border border-dk-border rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6">
        <form onSubmit={handleReviewSubmit} className="space-y-3 bg-dk-page p-4 rounded-xl h-fit">
          <h3 className="font-extrabold text-sm text-dk-high">ثبت دیدگاه یا پرسش درباره این کالا</h3>
          <input
            value={revName}
            onChange={(e) => setRevName(e.target.value)}
            placeholder="نام شما"
            className="w-full border border-dk-border bg-white rounded-lg px-3 py-2 text-xs outline-none"
          />
          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-1.5 font-bold cursor-pointer">
              <input type="checkbox" checked={revIsQ} onChange={(e) => setRevIsQ(e.target.checked)} />
              ثبت به عنوان پرسش از فروشنده
            </label>
            {!revIsQ && (
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                className="border border-dk-border bg-white rounded px-2 py-1 text-xs font-bold"
              >
                <option value={5}>۵ ستاره (عالی)</option>
                <option value={4}>۴ ستاره</option>
                <option value={3}>۳ ستاره</option>
              </select>
            )}
          </div>
          <textarea
            required
            rows={3}
            value={revComment}
            onChange={(e) => setRevComment(e.target.value)}
            placeholder="تجربه خرید یا سوال خود را بنویسید..."
            className="w-full border border-dk-border bg-white rounded-lg px-3 py-2 text-xs outline-none"
          />
          <button className="w-full bg-brand-primary text-white font-bold py-2.5 rounded-lg text-xs">
            ثبت دیدگاه
          </button>
        </form>

        <div className="space-y-3">
          <h3 className="font-extrabold text-sm text-dk-high">دیدگاه‌ها و پرسش‌های کاربران ({reviews.length})</h3>
          {reviews.map((r) => (
            <div key={r.id} className="border-b border-dk-borderLight pb-3">
              <div className="flex items-center justify-between text-xs mb-1">
                <strong className="text-dk-high">
                  {r.is_question ? "❓ " : "⭐ "}
                  {r.author_name}
                </strong>
                {!r.is_question && <span className="text-amber-500 font-bold">{"★".repeat(r.rating)}</span>}
              </div>
              <p className="text-xs text-dk-body leading-6">{r.comment}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mobile Sticky Bottom Add-to-Cart Bar (Exact Digikala Mobile Pattern) */}
      <div className="no-print lg:hidden fixed bottom-12 left-0 right-0 z-40 bg-white border-t border-dk-border px-4 py-2.5 flex items-center justify-between shadow-lg">
        <button
          disabled={selectedVariant.stock === 0}
          onClick={handleAdd}
          className="bg-brand-primary text-white font-extrabold px-6 py-2.5 rounded-lg text-xs"
        >
          {t("addToCart")}
        </button>
        <div className="text-left">
          {pct > 0 && (
            <span className="bg-brand-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1">
              {pct}%
            </span>
          )}
          <span className="text-sm font-extrabold text-dk-high">
            {formatPrice(price, lang)} <small className="text-[10px]">{t("toman")}</small>
          </span>
        </div>
      </div>

      {/* Product QR Code Printable Modal (Feature #7) */}
      {qrOpen && (
        <div className="fixed inset-0 z-[110] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-dk-border p-6 max-w-sm w-full text-center relative">
            <button onClick={() => setQrOpen(false)} className="absolute top-3 left-3 text-dk-muted">
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-extrabold text-sm text-dk-high mb-1">کیوآرکد اختصاصی کالا (قابل چاپ روی قفسه)</h3>
            <p className="text-xs text-dk-muted mb-3">{title}</p>
            <div className="border-2 border-dashed border-dk-border rounded-xl p-4 inline-block bg-white mb-4">
              <img
                src={`/api/qr?url=${encodeURIComponent(currentUrl)}&format=svg`}
                alt="Product QR Code"
                className="w-48 h-48 mx-auto"
              />
              <div className="text-xs font-extrabold text-brand-primary mt-2">
                {formatPrice(price, lang)} {t("toman")} | {product.sku}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 bg-brand-primary text-white font-bold py-2 rounded-lg text-xs flex items-center justify-center gap-1"
              >
                <Printer className="w-4 h-4" />
                چاپ برچسب قفسه
              </button>
              <a
                href={`/api/qr?url=${encodeURIComponent(currentUrl)}&format=png`}
                download={`${product.sku}-qr.png`}
                className="flex-1 border border-dk-border font-bold py-2 rounded-lg text-xs text-dk-high"
              >
                دانلود PNG
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
