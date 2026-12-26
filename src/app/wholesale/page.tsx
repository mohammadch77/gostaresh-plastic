"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Award, FileText, Phone, CheckCircle2, X } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, pickLang, TIER_META } from "@/lib/i18n";
import { getProductImage } from "@/lib/productImages";

interface WholesaleProduct {
  id: number;
  sku: string;
  slug: string;
  title_fa: string;
  title_tr: string;
  title_en: string;
  emoji_visual: string;
  price: string;
  wholesale_price: string | null;
  wholesale_min_qty: number;
  default_variant_id: number;
  default_variant_label: string;
  category_fa: string;
}

export default function WholesaleClubPage() {
  const { lang, t, user, company, addToCart, showToast } = useStore();
  const [products, setProducts] = useState<WholesaleProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [invoiceModal, setInvoiceModal] = useState(false);
  const [workshopName, setWorkshopName] = useState("");
  const [workshopPhone, setWorkshopPhone] = useState(user?.phone || "");
  const [workshopNote, setWorkshopNote] = useState("");
  const [invoiceSent, setInvoiceSent] = useState(false);

  useEffect(() => {
    fetch("/api/products?limit=24&sort=bestseller")
      .then((r) => r.json())
      .then((d) => setProducts(d.items || []))
      .finally(() => setLoading(false));
  }, []);

  const tier = TIER_META[user?.customer_tier || "pro_baker"] || TIER_META.pro_baker;
  const phoneCall = company?.phones?.[0] || "021-55678900";

  const handleBulkAdd = (p: WholesaleProduct) => {
    const qty = Math.max(4, p.wholesale_min_qty || 4);
    const unitRetail = Number(p.price);
    const unitWholesale = p.wholesale_price ? Number(p.wholesale_price) : Math.round(unitRetail * 0.88);
    addToCart(
      {
        productId: p.id,
        variantId: p.default_variant_id,
        slug: p.slug,
        title: pickLang(p as unknown as Record<string, unknown>, "title", lang),
        variantLabel: `${p.default_variant_label || "بسته"} (کارتن عمده)`,
        emoji: p.emoji_visual || "🧁",
        price: unitRetail,
        wholesalePrice: unitWholesale,
        wholesaleMinQty: qty,
      },
      qty
    );
    showToast(`۱ کارتن (${qty} واحد عمده) به سبد خرید اضافه شد`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6 space-y-8">
      {/* Stitch _9 Purple Club Hero Banner */}
      <section className="bg-club-violet text-on-club-violet rounded-2xl p-6 lg:p-8 flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-col gap-3 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 bg-light-surface text-club-violet px-3.5 py-1 rounded-full text-xs font-extrabold w-fit">
            <Award className="w-4 h-4" />
            <span>پنل اختصاصی کارگاه‌ها، قنادی‌ها و کافه‌ها (B2B)</span>
          </span>
          <h1 className="text-2xl lg:text-[34px] font-extrabold leading-snug">
            خرید عمده با قیمت کارخانه و فاکتور رسمی
          </h1>
          <p className="text-sm lg:text-base opacity-90 leading-7">
            سفارش‌های کارتنی و پالتی را با تخفیف پلکانی تا ۱۸٪، اعتبار خرید ماهانه و ارسال رایگان باربری یا پیک ویژه دریافت کنید.
          </p>
        </div>

        {/* Membership Status Card */}
        <div className="bg-light-surface text-light-on-surface rounded-xl p-5 flex flex-col gap-3 min-w-[280px] w-full sm:w-auto shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-bold text-light-on-surface-variant">سطح عضویت شما</span>
            <span className="bg-violet-tint text-club-violet px-3 py-0.5 rounded-full text-xs font-extrabold">
              {user ? tier.fa : "قناد طلایی"}
            </span>
          </div>
          <div className="flex items-baseline justify-between pt-1">
            <span className="text-xs text-light-on-surface-variant">امتیاز قابل تبدیل:</span>
            <span className="text-xl font-extrabold text-club-violet tabular-nums">۴,۸۵۰ امتیاز</span>
          </div>
          <div className="flex items-baseline justify-between border-t border-light-outline-variant pt-2.5">
            <span className="text-xs text-light-on-surface-variant">سقف اعتبار خرید چکی/ماهانه:</span>
            <span className="text-sm font-extrabold text-light-tertiary tabular-nums">۵۰,۰۰۰,۰۰۰ تومان</span>
          </div>
        </div>
      </section>

      {/* Stitch _9 Wholesale Tier Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
          <span className="text-xs font-bold text-light-on-surface-variant">سطح ۱ — کارگاه کوچک</span>
          <h2 className="text-lg font-extrabold text-light-on-surface">خرید بالای ۱۰ میلیون تومان</h2>
          <p className="text-xs text-light-on-surface-variant leading-6">
            ۸٪ تخفیف عمده روی تمام مواد اولیه + ارسال رایگان تهران
          </p>
        </div>

        <div className="bg-violet-tint border-2 border-club-violet rounded-xl p-5 flex flex-col gap-1.5">
          <span className="text-xs font-extrabold text-club-violet">سطح فعال شما — قنادی طلایی</span>
          <h2 className="text-lg font-extrabold text-light-on-surface">خرید بالای ۲۵ میلیون تومان</h2>
          <p className="text-xs text-light-on-surface-variant leading-6">
            ۱۲٪ تخفیف پلکانی + صدور فاکتور رسمی ارزش‌افزوده + اولویت انبار
          </p>
        </div>

        <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1.5">
          <span className="text-xs font-bold text-light-tertiary">سطح ۳ — کارخانه و زنجیره‌ای</span>
          <h2 className="text-lg font-extrabold text-light-on-surface">خرید پالتی بالای ۶۰ میلیون</h2>
          <p className="text-xs text-light-on-surface-variant leading-6">
            تا ۱۸٪ تخفیف ویژه + پرداخت اعتباری ۴۵ روزه و مدیر فروش اختصاصی
          </p>
        </div>
      </section>

      {/* Stitch _9 Quick Bulk Order Table (Live PostgreSQL Data) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg lg:text-xl font-extrabold text-light-on-surface">
              لیست سفارش سریع کارتنی و پالتی
            </h2>
            <p className="text-xs text-light-on-surface-variant mt-0.5">
              قیمت‌های عمده مستقیم از انبار مرکزی گسترش پلاستیک — با یک کلیک به سبد عمده اضافه کنید
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`tel:${phoneCall.replace(/[^0-9+]/g, "")}`}
              className="inline-flex items-center gap-1.5 bg-light-surface border border-light-outline-variant px-3.5 py-2 rounded-lg text-xs font-bold text-light-on-surface hover:bg-light-surface-low tabular-nums"
            >
              <Phone className="w-4 h-4 text-light-primary" />
              <span>مشاوره عمده: {phoneCall}</span>
            </a>
            <button
              type="button"
              onClick={() => { setInvoiceSent(false); setInvoiceModal(true); }}
              className="inline-flex items-center gap-1.5 bg-light-surface border border-club-violet/40 px-4 py-2 rounded-lg text-xs font-bold text-club-violet hover:bg-violet-tint"
            >
              <FileText className="w-4 h-4" />
              <span>درخواست پیش‌فاکتور رسمی</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto border border-light-outline-variant rounded-xl bg-light-surface">
          <table className="w-full text-right border-collapse">
            <thead className="bg-light-surface-low border-b border-light-outline-variant text-xs">
              <tr>
                <th className="p-3.5 font-bold text-light-on-surface-variant">کالا</th>
                <th className="p-3.5 font-bold text-light-on-surface-variant">واحد کارتن</th>
                <th className="p-3.5 font-bold text-light-on-surface-variant">قیمت عادی کارتن</th>
                <th className="p-3.5 font-bold text-club-violet">قیمت باشگاه قنادان</th>
                <th className="p-3.5 font-bold text-light-on-surface-variant">سفارش سریع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-light-on-surface-variant">
                    در حال بارگذاری لیست قیمت عمده...
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const qty = Math.max(4, p.wholesale_min_qty || 4);
                  const retailTotal = Number(p.price) * qty;
                  const unitW = p.wholesale_price ? Number(p.wholesale_price) : Math.round(Number(p.price) * 0.88);
                  const clubTotal = unitW * qty;
                  const title = pickLang(p as unknown as Record<string, unknown>, "title", lang);

                  return (
                    <tr key={p.id} className="hover:bg-light-surface-low/60">
                      <td className="p-3.5">
                        <Link href={`/product/${p.slug}`} className="flex items-center gap-3 group">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getProductImage(p.slug, p.title_fa, p.category_fa)}
                            alt={title}
                            className="w-12 h-12 rounded-lg object-cover border border-light-outline-variant shrink-0"
                          />
                          <div>
                            <div className="font-bold text-light-on-surface group-hover:text-club-violet">
                              {title}
                            </div>
                            <div className="text-[11px] text-light-on-surface-variant font-mono">
                              کد: {p.sku}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="p-3.5 text-light-on-surface tabular-nums">
                        کارتن {qty} عددی ({p.default_variant_label || "استاندارد"})
                      </td>
                      <td className="p-3.5 text-light-on-surface-variant line-through tabular-nums">
                        {formatPrice(retailTotal)} ت
                      </td>
                      <td className="p-3.5 font-extrabold text-club-violet tabular-nums">
                        {formatPrice(clubTotal)} {t("toman")}
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => handleBulkAdd(p)}
                          className="bg-club-violet text-on-club-violet px-3.5 py-2 rounded-lg text-xs font-bold hover:opacity-90 whitespace-nowrap"
                        >
                          + افزودن ۱ کارتن
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Official Pro-Forma Invoice Request Modal */}
      {invoiceModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative shadow-2xl space-y-4">
            <button onClick={() => setInvoiceModal(false)} className="absolute top-4 left-4 text-light-outline">
              <X className="w-5 h-5" />
            </button>
            {invoiceSent ? (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-light-tertiary mx-auto" />
                <h3 className="font-extrabold text-base text-light-on-surface">درخواست پیش‌فاکتور ثبت شد</h3>
                <p className="text-xs text-light-on-surface-variant leading-6">
                  کارشناس فروش عمده گسترش پلاستیک ظرف کمتر از ۳۰ دقیقه با شما تماس می‌گیرد و پیش‌فاکتور رسمی را در بله یا تلگرام ارسال می‌کند.
                </p>
                <button
                  onClick={() => setInvoiceModal(false)}
                  className="bg-club-violet text-white px-6 py-2 rounded-lg text-xs font-bold"
                >
                  بستن
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setInvoiceSent(true);
                  showToast("درخواست پیش‌فاکتور رسمی برای واحد فروش عمده ارسال شد");
                }}
                className="space-y-3 text-xs"
              >
                <h3 className="font-extrabold text-base text-light-on-surface">درخواست پیش‌فاکتور رسمی کارگاهی</h3>
                <input
                  required
                  value={workshopName}
                  onChange={(e) => setWorkshopName(e.target.value)}
                  placeholder="نام قنادی / کارگاه / شرکت *"
                  className="w-full border border-light-outline-variant rounded-lg px-3 py-2.5 outline-none focus:border-club-violet"
                />
                <input
                  required
                  dir="ltr"
                  value={workshopPhone}
                  onChange={(e) => setWorkshopPhone(e.target.value)}
                  placeholder="09123456789 *"
                  className="w-full border border-light-outline-variant rounded-lg px-3 py-2.5 text-left font-mono outline-none focus:border-club-violet"
                />
                <textarea
                  rows={3}
                  value={workshopNote}
                  onChange={(e) => setWorkshopNote(e.target.value)}
                  placeholder="اقلام مورد نیاز و تعداد کارتن (مثلاً ۵ کارتن شکلات کارات، ۱۰ کارتن ظرف جار ۲۵۰ سی‌سی)..."
                  className="w-full border border-light-outline-variant rounded-lg px-3 py-2.5 outline-none focus:border-club-violet"
                />
                <button
                  type="submit"
                  className="w-full bg-club-violet text-white py-2.5 rounded-lg font-bold text-sm"
                >
                  ارسال درخواست پیش‌فاکتور
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
