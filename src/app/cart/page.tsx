"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Trash2, CheckCircle2, Printer, ChevronLeft, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, TIER_META } from "@/lib/i18n";
import { getProductImage } from "@/lib/productImages";

const DELIVERY_OPTIONS = [
  { id: "city_express", label: "پیک فوری ۲ ساعته (تهران و کرج)", sub: "تحویل امروز — مناسب شکلات و خامه", fee: 55000 },
  { id: "in_store_pickup", label: "تحویل حضوری از مغازه گسترش پلاستیک", sub: "آماده‌سازی فوری — رایگان", fee: 0 },
  { id: "post_pishtaz", label: "پست پیشتاز سراسری", sub: "تحویل ۲ الی ۴ روز کاری با کد رهگیری", fee: 75000 },
  { id: "tipax_freight", label: "تیپاکس / باربری شهرستان", sub: "ارسال ۴۸ ساعته کارتن‌های عمده", fee: 120000 },
];

const PAYMENT_OPTIONS = [
  { id: "shaparak_online", label: "پرداخت اینترنتی شاپرک", sub: "کلیه کارت‌های عضو شتاب — تایید آنی" },
  { id: "card_to_card", label: "کارت‌به‌کارت همکار (ثبت کد پیگیری)", sub: "واریز مستقیم به کارت فروشگاه" },
  { id: "cod_approved", label: "پرداخت در محل", sub: "مخصوص مشتریان تهران و تحویل حضوری" },
];

export default function CartPage() {
  const {
    t,
    cart,
    updateQty,
    removeItem,
    clearCart,
    user,
    company,
    affiliateRef,
    setAffiliateRef,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState(user?.full_name || "");
  const [customerPhone, setCustomerPhone] = useState(user?.phone || "");
  const [city, setCity] = useState(user?.city || "تهران");
  const [address, setAddress] = useState(user?.address || "");
  const [deliveryMethod, setDeliveryMethod] = useState("city_express");
  const [paymentMethod, setPaymentMethod] = useState("shaparak_online");
  const [receiptRef, setReceiptRef] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponData, setCouponData] = useState<{ code: string; discount: number; freeShipping: boolean; title_fa: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [createdOrder, setCreatedOrder] = useState<{
    order_number: string;
    total_amount: number;
    payment_method: string;
    delivery_method: string;
    customer_name: string;
  } | null>(null);

  const subtotal = cart.reduce((acc, item) => {
    const useW =
      item.wholesalePrice &&
      (item.qty >= (item.wholesaleMinQty || 5) || user?.customer_tier === "wholesale");
    const unit = useW ? Number(item.wholesalePrice) : item.price;
    return acc + unit * item.qty;
  }, 0);

  const tierPct = Number(user?.tier_discount_percent || 0);
  const tierDiscount = Math.round((subtotal * tierPct) / 100);
  const couponDiscount = couponData?.discount || 0;
  const selectedDel = DELIVERY_OPTIONS.find((d) => d.id === deliveryMethod) || DELIVERY_OPTIONS[0];
  const shippingCost =
    deliveryMethod === "in_store_pickup" || couponData?.freeShipping || subtotal >= 2000000
      ? 0
      : selectedDel.fee;
  const totalAmount = Math.max(0, subtotal - tierDiscount - couponDiscount + shippingCost);

  async function applyCoupon() {
    setErrorMsg("");
    const r = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput, subtotal }),
    });
    const d = await r.json();
    if (!r.ok) {
      setErrorMsg(d.error || "کد تخفیف نامعتبر است");
      setCouponData(null);
    } else {
      setCouponData(d.coupon);
      showToast(`کد تخفیف «${d.coupon.code}» اعمال شد!`);
    }
  }

  async function submitOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName || user?.full_name,
          customerPhone: customerPhone || user?.phone,
          city,
          address,
          deliveryMethod,
          paymentMethod,
          paymentReceiptRef: receiptRef,
          couponCode: couponData?.code || "",
          affiliateCode: affiliateRef,
          items: cart.map((x) => ({ variantId: x.variantId, qty: x.qty })),
        }),
      });
      const d = await r.json();
      if (!r.ok) {
        setErrorMsg(d.error || "خطا در ثبت سفارش");
      } else {
        setCreatedOrder(d.order);
        clearCart();
        showToast("سفارش شما با موفقیت ثبت شد!");
      }
    } catch {
      setErrorMsg("خطا در ارتباط با سرور");
    } finally {
      setSubmitting(false);
    }
  }

  if (createdOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="bg-light-surface border border-light-outline-variant rounded-2xl p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-teal-tint text-light-tertiary mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-xl font-extrabold text-light-on-surface">سفارش شما با موفقیت ثبت شد!</h1>
          <p className="text-sm text-light-on-surface-variant">
            شماره پیگیری سفارش: <strong className="font-mono text-light-primary">#{createdOrder.order_number}</strong>
          </p>
          <div className="bg-light-surface-low rounded-xl p-4 text-xs space-y-1.5 text-right border border-light-outline-variant">
            <div>گیرنده: <strong>{createdOrder.customer_name}</strong></div>
            <div>مبلغ نهایی: <strong className="tabular-nums">{formatPrice(createdOrder.total_amount)} {t("toman")}</strong></div>
            <div className="text-light-tertiary font-bold">گزارش سفارش بلافاصله به ربات تلگرام و بله مدیریت ارسال شد.</div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2 no-print">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 border border-light-outline-variant px-4 py-2.5 rounded-lg text-xs font-bold"
            >
              <Printer className="w-4 h-4" /> چاپ رسید سفارش
            </button>
            <Link href="/account" className="bg-light-primary text-white px-5 py-2.5 rounded-lg text-xs font-bold">
              پیگیری در حساب کاربری
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-saffron-tint text-light-primary mx-auto flex items-center justify-center">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-extrabold text-light-on-surface">سبد خرید شما خالی است</h1>
        <p className="text-sm text-light-on-surface-variant">
          از میان بیش از ۱۰,۰۰۰ قلم لوازم قنادی و ظروف بسته‌بندی، کالاهای مورد نیازتان را انتخاب کنید.
        </p>
        <div className="flex justify-center gap-3">
          <Link href="/products" className="bg-light-primary text-white px-6 py-2.5 rounded-lg text-sm font-bold">
            مشاهده محصولات
          </Link>
          <Link href="/wholesale" className="bg-violet-tint text-club-violet border border-club-violet/30 px-6 py-2.5 rounded-lg text-sm font-bold">
            خرید عمده کارگاهی
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-5 space-y-6">
      {/* Stitch 3-Step Checkout Stepper (_6) */}
      <div className="bg-light-surface border border-light-outline-variant rounded-xl p-4 flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm">
        <div className="flex items-center gap-2 text-light-primary font-bold">
          <span className="w-7 h-7 rounded-full bg-light-primary text-white flex items-center justify-center tabular-nums">۱</span>
          <span>سبد خرید و زمان ارسال</span>
        </div>
        <ChevronLeft className="w-4 h-4 text-light-outline hidden sm:block" />
        <div className="flex items-center gap-2 text-light-on-surface-variant">
          <span className="w-7 h-7 rounded-full bg-light-surface-container flex items-center justify-center tabular-nums">۲</span>
          <span>پرداخت امن شاپرک / کارت‌به‌کارت</span>
        </div>
        <ChevronLeft className="w-4 h-4 text-light-outline hidden sm:block" />
        <div className="flex items-center gap-2 text-light-on-surface-variant">
          <span className="w-7 h-7 rounded-full bg-light-surface-container flex items-center justify-center tabular-nums">۳</span>
          <span>تحویل سفارش</span>
        </div>
      </div>

      {/* Stitch 2-Column Cart & Summary */}
      <form onSubmit={submitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right Column (8 cols): Items + Delivery + Payment + Address */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {/* Cart Items Card */}
          <section className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h1 className="text-lg font-extrabold text-light-on-surface">سبد خرید شما</h1>
              <span className="text-xs font-bold text-light-tertiary">آماده ارسال فوری از انبار مرکزی</span>
            </div>

            <div className="divide-y divide-light-outline-variant">
              {cart.map((item) => {
                const useW =
                  item.wholesalePrice &&
                  (item.qty >= (item.wholesaleMinQty || 5) || user?.customer_tier === "wholesale");
                const unitPrice = useW ? Number(item.wholesalePrice) : item.price;

                return (
                  <div key={item.variantId} className="py-4 first:pt-0 last:pb-0 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getProductImage(item.slug, item.title)}
                        alt={item.title}
                        className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover border border-light-outline-variant shrink-0"
                      />
                      <div className="flex flex-col gap-1">
                        <Link href={`/product/${item.slug}`} className="text-sm font-bold text-light-on-surface hover:text-light-primary">
                          {item.title}
                        </Link>
                        <span className="text-xs text-light-tertiary">
                          تنوع: {item.variantLabel} | موجود در انبار گسترش پلاستیک
                        </span>
                        <span className="text-sm font-extrabold text-light-on-surface tabular-nums">
                          {formatPrice(unitPrice)} {t("toman")}
                          {useW && <span className="mr-2 text-[11px] text-club-violet">(قیمت عمده)</span>}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2 border border-light-outline-variant rounded-lg px-2 py-1">
                        <button
                          type="button"
                          onClick={() => updateQty(item.variantId, item.qty + 1)}
                          className="text-light-primary font-extrabold text-base px-1.5"
                        >
                          +
                        </button>
                        <span className="text-sm font-bold tabular-nums px-2">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.variantId, item.qty - 1)}
                          className="text-light-on-surface-variant font-extrabold text-base px-1.5"
                        >
                          −
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Receiver Details */}
          <section className="bg-light-surface border border-light-outline-variant rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-light-on-surface">مشخصات تحویل‌گیرنده</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="نام و نام خانوادگی / نام قنادی *"
                className="border border-light-outline-variant rounded-lg px-3 py-2.5 outline-none focus:border-light-primary"
              />
              <input
                required
                dir="ltr"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="09123456789 *"
                className="border border-light-outline-variant rounded-lg px-3 py-2.5 text-left font-mono outline-none focus:border-light-primary"
              />
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="شهر *"
                className="border border-light-outline-variant rounded-lg px-3 py-2.5 outline-none focus:border-light-primary"
              />
              <input
                required={deliveryMethod !== "in_store_pickup"}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="نشانی کامل پستی یا کارگاه..."
                className="sm:col-span-3 border border-light-outline-variant rounded-lg px-3 py-2.5 outline-none focus:border-light-primary"
              />
            </div>
          </section>

          {/* Stitch Delivery & Payment Selection */}
          <section className="bg-light-surface border border-light-outline-variant rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="flex flex-col gap-2.5">
              <h2 className="text-sm font-extrabold text-light-on-surface">انتخاب روش ارسال</h2>
              {DELIVERY_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-2.5 p-3 rounded-lg cursor-pointer transition ${
                    deliveryMethod === opt.id
                      ? "border-2 border-light-primary bg-saffron-tint"
                      : "border border-light-outline-variant hover:bg-light-surface-low"
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === opt.id}
                    onChange={() => setDeliveryMethod(opt.id)}
                    className="mt-1 accent-light-primary"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-light-on-surface">{opt.label}</span>
                    <span className="text-[11px] text-light-on-surface-variant">{opt.sub}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex flex-col gap-2.5">
              <h2 className="text-sm font-extrabold text-light-on-surface">روش پرداخت</h2>
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`flex items-start gap-2.5 p-3 rounded-lg cursor-pointer transition ${
                    paymentMethod === opt.id
                      ? "border-2 border-light-primary bg-saffron-tint"
                      : "border border-light-outline-variant hover:bg-light-surface-low"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === opt.id}
                    onChange={() => setPaymentMethod(opt.id)}
                    className="mt-1 accent-light-primary"
                  />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-light-on-surface">{opt.label}</span>
                    <span className="text-[11px] text-light-on-surface-variant">{opt.sub}</span>
                  </div>
                </label>
              ))}

              {paymentMethod === "card_to_card" && (
                <div className="bg-light-surface-low border border-light-outline-variant rounded-lg p-3 text-xs space-y-2">
                  <div className="font-bold text-light-on-surface">
                    شماره کارت: <span dir="ltr" className="font-mono">{company?.card_to_card_number || "6037-9975-1234-5678"}</span>
                  </div>
                  <div className="text-[11px] text-light-on-surface-variant">
                    به نام: {company?.card_to_card_owner || "مدیریت فروشگاه گسترش پلاستیک"}
                  </div>
                  <input
                    value={receiptRef}
                    onChange={(e) => setReceiptRef(e.target.value)}
                    placeholder="شماره پیگیری فیش واریزی"
                    className="w-full bg-white border border-light-outline-variant rounded-lg px-3 py-1.5 text-xs outline-none"
                  />
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Left Column (4 cols): Stitch Sticky Gray Order Summary BuyBox (#F0F0F1) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-32 bg-light-surface-container border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
          <h2 className="text-sm font-extrabold text-light-on-surface border-b border-light-outline-variant pb-3">
            خلاصه سفارش
          </h2>

          <div className="flex flex-col gap-2.5 border-b border-light-outline-variant pb-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant">قیمت کالاها ({cart.length} قلم)</span>
              <span className="font-bold text-light-on-surface tabular-nums">
                {formatPrice(subtotal)} {t("toman")}
              </span>
            </div>
            {tierDiscount > 0 && (
              <div className="flex items-center justify-between text-club-violet font-bold">
                <span>تخفیف رده {TIER_META[user?.customer_tier || "home"]?.fa} ({tierPct}٪)</span>
                <span className="tabular-nums">− {formatPrice(tierDiscount)} ت</span>
              </div>
            )}
            {couponDiscount > 0 && (
              <div className="flex items-center justify-between text-light-primary font-bold">
                <span>تخفیف کد {couponData?.code}</span>
                <span className="tabular-nums">− {formatPrice(couponDiscount)} ت</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant">هزینه ارسال</span>
              <span className="font-bold text-light-tertiary tabular-nums">
                {shippingCost === 0 ? "رایگان (پیشنهاد ویژه)" : `${formatPrice(shippingCost)} تومان`}
              </span>
            </div>
          </div>

          {/* Coupon + Affiliate Code */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="کد تخفیف (مثلاً GOSTARESH10)"
                className="w-full bg-light-surface border border-light-outline-variant rounded-lg px-3 py-2 text-xs outline-none"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="shrink-0 bg-light-surface border border-light-outline-variant px-3.5 py-2 rounded-lg text-xs font-bold hover:bg-light-surface-low"
              >
                ثبت
              </button>
            </div>
            <input
              type="text"
              value={affiliateRef}
              onChange={(e) => setAffiliateRef(e.target.value)}
              placeholder="کد معرف / همکاری در فروش (اختیاری)"
              className="w-full bg-light-surface border border-light-outline-variant rounded-lg px-3 py-2 text-xs outline-none"
            />
          </div>

          {errorMsg && <div className="text-xs text-red-600 font-bold">{errorMsg}</div>}

          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-bold text-light-on-surface">مبلغ قابل پرداخت</span>
            <span className="text-xl font-extrabold text-light-on-surface tabular-nums">
              {formatPrice(totalAmount)} {t("toman")}
            </span>
          </div>

          <button
            disabled={submitting}
            type="submit"
            className="w-full bg-light-primary text-light-on-primary py-3 rounded-lg text-sm font-bold hover:opacity-90 transition disabled:opacity-50"
          >
            {submitting ? "در حال ثبت سفارش..." : "تأیید و پرداخت نهایی"}
          </button>
        </aside>
      </form>
    </div>
  );
}
