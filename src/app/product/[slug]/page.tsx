"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  QrCode,
  ShieldCheck,
  Zap,
  Package,
  Star,
  Phone,
  X,
  Printer,
  Share2,
  Send,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, pickLang } from "@/lib/i18n";
import { getProductGallery, getProductImage } from "@/lib/productImages";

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
  is_amazing?: boolean;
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
  const [buyMode, setBuyMode] = useState<"retail" | "wholesale">("retail");
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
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
          setActivePhotoIdx(0);
          setBuyMode("retail");
        }
      })
      .finally(() => setLoading(false));
  }, [params?.slug]);

  if (loading) {
    return <div className="max-w-7xl mx-auto p-12 text-center text-sm text-light-on-surface-variant">در حال بارگذاری مشخصات کالا...</div>;
  }
  if (!product || !selectedVariant) {
    return <div className="max-w-7xl mx-auto p-12 text-center font-bold">محصول مورد نظر یافت نشد.</div>;
  }

  const title = pickLang(product as unknown as Record<string, unknown>, "title", lang);
  const desc = pickLang(product as unknown as Record<string, unknown>, "description", lang);
  const gallery = getProductGallery(product.slug, product.title_fa, product.category_fa);

  const retailPrice = Number(selectedVariant.price);
  const wholesaleUnitPrice = selectedVariant.wholesale_price
    ? Number(selectedVariant.wholesale_price)
    : Math.round(retailPrice * 0.9);
  const minQty = selectedVariant.wholesale_min_qty || 4;

  const displayPrice = buyMode === "wholesale" ? wholesaleUnitPrice : retailPrice;
  const old = selectedVariant.compare_at_price ? Number(selectedVariant.compare_at_price) : 0;
  const pct = old > displayPrice ? Math.round(((old - displayPrice) / old) * 100) : 0;
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";
  const phoneCall = company?.phones?.[0] || "021-55678900";

  const handleAdd = () => {
    addToCart(
      {
        productId: product.id,
        variantId: selectedVariant.id,
        slug: product.slug,
        title,
        variantLabel: selectedVariant.label_fa,
        emoji: product.emoji_visual || "🧁",
        price: retailPrice,
        wholesalePrice: wholesaleUnitPrice,
        wholesaleMinQty: minQty,
        expiryDate: product.expiry_date_str,
      },
      buyMode === "wholesale" ? minQty : 1
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        authorName: revName || "کاربر قنادی",
        rating: revRating,
        comment: revComment,
        isQuestion: revIsQ,
      }),
    });
    if (res.ok) {
      const d = await res.json();
      setReviews((prev) => [d.review, ...prev]);
      setRevComment("");
      showToast("دیدگاه شما با موفقیت ثبت شد");
    }
  };

  const specEntries = Object.entries(product.specs_json || {});

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-5 pb-24 lg:pb-10 space-y-8">
      {/* Stitch Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs text-light-on-surface-variant">
        <Link href="/" className="hover:text-light-primary">گسترش پلاستیک</Link>
        <span>/</span>
        <Link href={`/products?category=${product.category_slug || ""}`} className="hover:text-light-primary">
          {product.category_fa || "محصولات"}
        </Link>
        <span>/</span>
        <span className="text-light-on-surface font-bold">{title}</span>
      </nav>

      {/* Stitch 3-Column Digikala PDP Layout (_3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Column 1 (Right in RTL): Product Gallery + QR Trigger */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="relative w-full h-80 sm:h-96 bg-light-surface-low border border-light-outline-variant rounded-xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={gallery[activePhotoIdx] || gallery[0]}
              alt={title}
              className="w-full h-full object-cover"
            />
            {product.is_amazing && (
              <span className="absolute top-3 right-3 bg-saffron-caramel text-on-saffron-caramel px-3 py-1 rounded-full text-xs font-extrabold">
                پیشنهاد شگفت‌انگیز
              </span>
            )}
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                title="کیوآرکد قفسه و اشتراک"
                className="w-9 h-9 rounded-lg bg-white/95 border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:text-light-primary shadow-xs"
              >
                <QrCode className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(currentUrl);
                  showToast("لینک محصول کپی شد");
                }}
                title="کپی لینک محصول"
                className="w-9 h-9 rounded-lg bg-white/95 border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:text-light-primary shadow-xs"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {gallery.map((imgUrl, idx) => (
              <button
                key={imgUrl}
                type="button"
                onClick={() => setActivePhotoIdx(idx)}
                className={`h-20 rounded-lg overflow-hidden bg-light-surface-low ${
                  activePhotoIdx === idx
                    ? "border-2 border-light-primary"
                    : "border border-light-outline-variant"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgUrl} alt={`نمای ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Column 2 (Center): Details, Retail vs Wholesale Carton Selector & Specs */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="flex flex-col gap-2 border-b border-light-outline-variant pb-4">
            <span className="text-xs font-bold text-light-tertiary">
              برند {product.brand || "گسترش پلاستیک"} | کد کالا: {product.sku}
            </span>
            <h1 className="text-xl lg:text-2xl font-extrabold text-light-on-surface leading-snug">
              {title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-saffron-caramel fill-saffron-caramel" />
                <span className="font-bold text-light-on-surface tabular-nums">{product.rating_avg || "4.8"}</span>
                <span className="text-light-on-surface-variant">({product.review_count || reviews.length} دیدگاه قنادان)</span>
              </div>
              <span className="text-light-tertiary font-semibold">۹۶٪ رضایت قنادان و کارگاه‌ها</span>
            </div>
          </div>

          {/* Variants Selector (if multiple weights/sizes) */}
          {variants.length > 1 && (
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-bold text-light-on-surface">انتخاب وزن / بسته‌بندی</h2>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariant(v)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition ${
                      selectedVariant.id === v.id
                        ? "border-2 border-light-primary bg-saffron-tint text-light-primary"
                        : "border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary"
                    }`}
                  >
                    {v.label_fa}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stitch Tier Selector (خرید تکی vs خرید کارتنی باشگاه قنادان) */}
          <div className="flex flex-col gap-2.5">
            <h2 className="text-sm font-bold text-light-on-surface">انتخاب نوع خرید (تک یا کارتنی)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBuyMode("retail")}
                className={`p-3.5 rounded-xl text-right flex flex-col gap-1 transition ${
                  buyMode === "retail"
                    ? "border-2 border-light-primary bg-saffron-tint"
                    : "border border-light-outline-variant bg-light-surface hover:border-light-primary"
                }`}
              >
                <span className="text-sm font-bold text-light-on-surface">خرید تکی (۱ بسته)</span>
                <span className="text-xs text-light-on-surface-variant tabular-nums">
                  {formatPrice(retailPrice)} {t("toman")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setBuyMode("wholesale")}
                className={`p-3.5 rounded-xl text-right flex flex-col gap-1 transition ${
                  buyMode === "wholesale"
                    ? "border-2 border-club-violet bg-violet-tint"
                    : "border border-light-outline-variant bg-light-surface hover:border-club-violet"
                }`}
              >
                <span className="text-sm font-bold text-club-violet">خرید کارتنی ({minQty} عدد به بالا)</span>
                <span className="text-xs text-light-on-surface-variant tabular-nums">
                  {formatPrice(wholesaleUnitPrice)} تومان / هر واحد
                </span>
              </button>
            </div>
          </div>

          {/* Stitch Key Specifications (2x2 Gray Cards) */}
          <div className="flex flex-col gap-2.5">
            <h2 className="text-sm font-bold text-light-on-surface">ویژگی‌های اصلی محصول</h2>
            <ul className="grid grid-cols-2 gap-2.5">
              {specEntries.slice(0, 4).map(([k, v]) => (
                <li
                  key={k}
                  className="bg-light-surface-low p-3 rounded-lg border border-light-outline-variant flex flex-col gap-1"
                >
                  <span className="text-xs text-light-on-surface-variant">{k}</span>
                  <span className="text-xs font-bold text-light-on-surface">{String(v)}</span>
                </li>
              ))}
              {product.expiry_date_str && (
                <li className="bg-light-surface-low p-3 rounded-lg border border-light-outline-variant flex flex-col gap-1">
                  <span className="text-xs text-light-on-surface-variant">تاریخ انقضا</span>
                  <span className="text-xs font-bold text-light-tertiary tabular-nums">
                    {product.expiry_date_str} (تولید تازه)
                  </span>
                </li>
              )}
            </ul>
          </div>

          {/* Product Description & Usage Guide */}
          <div className="border-t border-light-outline-variant pt-4 space-y-2 text-xs leading-6 text-light-on-surface-variant">
            <h3 className="text-sm font-bold text-light-on-surface">توضیحات و راهنمای مصرف</h3>
            <p>{desc}</p>
            {product.usage_guide_fa && (
              <div className="bg-teal-tint/60 border border-freshness-teal/25 rounded-lg p-3 text-light-on-surface">
                <strong className="text-light-tertiary">نکته تخصصی قنادی: </strong>
                {product.usage_guide_fa}
              </div>
            )}
          </div>
        </div>

        {/* Column 3 (Left in RTL): Stitch Sticky Gray BuyBox (#F0F0F1) */}
        <aside className="lg:col-span-3 lg:sticky lg:top-32 bg-light-surface-container border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3.5">
            <span className="text-sm font-extrabold text-light-on-surface">فروشنده: گسترش پلاستیک</span>
            <span className="bg-teal-tint text-on-freshness-teal px-2.5 py-0.5 rounded-full text-xs font-bold">
              منتخب
            </span>
          </div>

          <div className="flex flex-col gap-2.5 border-b border-light-outline-variant pb-3.5 text-xs">
            <div className="flex items-center gap-2 text-light-on-surface">
              <ShieldCheck className="w-4 h-4 text-light-tertiary shrink-0" />
              <span>ضمانت اصالت و سلامت فیزیکی کالا</span>
            </div>
            <div className="flex items-center gap-2 text-light-tertiary font-bold">
              <Package className="w-4 h-4 shrink-0" />
              <span>
                {selectedVariant.stock > 0
                  ? `موجود در انبار گسترش پلاستیک (${selectedVariant.stock} عدد)`
                  : "ناموجود در انبار"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-light-on-surface">
              <Zap className="w-4 h-4 text-light-primary shrink-0" />
              <span>ارسال فوری ۲ ساعته (پیک تهران)</span>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {pct > 0 && (
              <div className="flex items-center justify-between">
                <span className="bg-saffron-caramel text-on-saffron-caramel px-2.5 py-0.5 rounded-full text-xs font-extrabold tabular-nums">
                  {pct}٪
                </span>
                <span className="text-xs text-light-on-surface-variant line-through tabular-nums">
                  {formatPrice(old)} {t("toman")}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-light-on-surface-variant">
                {buyMode === "wholesale" ? `قیمت هر واحد (کارتن ${minQty} تایی):` : "قیمت فروش:"}
              </span>
              <span className="text-xl font-extrabold text-light-on-surface tabular-nums">
                {formatPrice(displayPrice)} {t("toman")}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={selectedVariant.stock <= 0}
            onClick={handleAdd}
            className={`w-full py-3 rounded-lg text-sm font-bold text-white transition disabled:opacity-40 ${
              buyMode === "wholesale" ? "bg-club-violet hover:opacity-90" : "bg-light-primary hover:opacity-90"
            }`}
          >
            {buyMode === "wholesale" ? `افزودن کارتن (${minQty} عددی) به سبد` : "افزودن به سبد خرید"}
          </button>

          <a
            href={`tel:${phoneCall.replace(/[^0-9+]/g, "")}`}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-light-surface border border-light-outline-variant text-light-on-surface py-2.5 rounded-lg text-xs font-bold hover:bg-light-surface-low tabular-nums"
          >
            <Phone className="w-4 h-4 text-light-primary" />
            <span>سفارش تلفنی: {phoneCall}</span>
          </a>
        </aside>
      </div>

      {/* Complementary Cross-Sell Products */}
      {complementary.length > 0 && (
        <section className="space-y-3 pt-4 border-t border-light-outline-variant">
          <h2 className="text-lg font-extrabold text-light-on-surface">کالاهای مکمل پیشنهادی برای قنادان</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {complementary.map((c) => (
              <div
                key={c.id}
                className="bg-light-surface border border-light-outline-variant rounded-xl p-3 flex flex-col justify-between gap-2.5"
              >
                <Link href={`/product/${c.slug}`} className="space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getProductImage(c.slug, c.title_fa)}
                    alt={c.title_fa}
                    className="w-full h-32 rounded-lg object-cover bg-light-surface-low"
                  />
                  <div className="text-xs font-bold text-light-on-surface line-clamp-2">{c.title_fa}</div>
                </Link>
                <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                  <span className="text-xs font-extrabold tabular-nums">{formatPrice(c.price)} ت</span>
                  <button
                    onClick={() =>
                      addToCart({
                        productId: c.id,
                        variantId: c.default_variant_id,
                        slug: c.slug,
                        title: c.title_fa,
                        variantLabel: c.default_variant_label || "استاندارد",
                        emoji: c.emoji_visual || "🧁",
                        price: Number(c.price),
                      })
                    }
                    className="text-[11px] font-bold bg-light-surface-container hover:bg-light-primary hover:text-white px-2.5 py-1 rounded-md"
                  >
                    + سبد
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reviews & Q&A */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-light-outline-variant">
        <div className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-xl p-5 space-y-3">
          <h3 className="font-extrabold text-sm text-light-on-surface">ثبت دیدگاه یا پرسش درباره این کالا</h3>
          <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
            <input
              value={revName}
              onChange={(e) => setRevName(e.target.value)}
              placeholder="نام شما یا نام قنادی"
              className="w-full border border-light-outline-variant rounded-lg px-3 py-2 outline-none focus:border-light-primary"
            />
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={revIsQ} onChange={(e) => setRevIsQ(e.target.checked)} />
                <span>ثبت به عنوان پرسش</span>
              </label>
              {!revIsQ && (
                <select
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="border border-light-outline-variant rounded-lg px-2 py-1 bg-white"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} ستاره</option>
                  ))}
                </select>
              )}
            </div>
            <textarea
              required
              rows={3}
              value={revComment}
              onChange={(e) => setRevComment(e.target.value)}
              placeholder="تجربه کار با این محصول یا سوال خود را بنویسید..."
              className="w-full border border-light-outline-variant rounded-lg px-3 py-2 outline-none focus:border-light-primary"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-light-primary text-white px-5 py-2 rounded-lg font-bold"
            >
              <Send className="w-3.5 h-3.5" /> ارسال دیدگاه
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-extrabold text-sm text-light-on-surface">دیدگاه‌ها و پرسش‌های قنادان ({reviews.length})</h3>
          {reviews.length === 0 ? (
            <div className="bg-light-surface-low rounded-xl p-6 text-xs text-light-on-surface-variant text-center">
              هنوز دیدگاهی ثبت نشده است. اولین نفر باشید!
            </div>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="bg-light-surface border border-light-outline-variant rounded-xl p-4 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-light-on-surface">{r.author_name}</span>
                  <span className="text-[11px] bg-teal-tint text-light-tertiary px-2 py-0.5 rounded-full font-bold">
                    {r.is_question ? "پرسش" : `${r.rating} ★`}
                  </span>
                </div>
                <p className="text-light-on-surface-variant leading-6">{r.comment}</p>
                {r.admin_reply && (
                  <div className="bg-saffron-tint/60 rounded-lg p-2.5 text-light-on-surface mt-2">
                    <strong className="text-light-primary">پاسخ گسترش پلاستیک: </strong>
                    {r.admin_reply}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Mobile Sticky PDP Buy Bar (_8) */}
      <div className="no-print lg:hidden fixed bottom-14 inset-x-0 z-30 bg-light-surface border-t border-light-outline-variant px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg">
        <div>
          <div className="text-[10px] text-light-on-surface-variant">قیمت فروش</div>
          <div className="text-sm font-extrabold text-light-on-surface tabular-nums">
            {formatPrice(displayPrice)} {t("toman")}
          </div>
        </div>
        <button
          onClick={handleAdd}
          className="bg-light-primary text-white px-6 py-2.5 rounded-lg text-xs font-bold"
        >
          افزودن به سبد خرید
        </button>
      </div>

      {/* Printable Product Shelf QR Modal */}
      {qrOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="flex items-center justify-between no-print">
              <span className="font-bold text-sm">کیوآرکد قفسه و صفحه محصول</span>
              <button onClick={() => setQrOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="border-2 border-dashed border-light-outline-variant rounded-xl p-4 space-y-2">
              <div className="text-xs font-extrabold text-light-primary">گسترش پلاستیک</div>
              <div className="text-xs font-bold text-light-on-surface">{title}</div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/qr?format=svg&url=${encodeURIComponent(currentUrl)}`}
                alt="QR محصول"
                className="w-44 h-44 mx-auto"
              />
              <div className="text-xs font-mono text-light-on-surface-variant">{product.sku}</div>
            </div>
            <button
              onClick={() => window.print()}
              className="no-print w-full inline-flex items-center justify-center gap-1.5 bg-light-primary text-white py-2.5 rounded-lg text-xs font-bold"
            >
              <Printer className="w-4 h-4" /> چاپ لیبل قفسه
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
