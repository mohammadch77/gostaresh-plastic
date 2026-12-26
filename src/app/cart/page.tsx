"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Trash2, Plus, Minus, CheckCircle2, Printer, Truck, CreditCard, Store } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, TIER_META } from "@/lib/i18n";

const DELIVERY_OPTIONS = [
  { id: "in_store_pickup", label: "تحویل حضوری از درب مغازه گسترش پلاستیک", sub: "آماده‌سازی فوری — بدون هزینه ارسال", fee: 0 },
  { id: "city_express", label: "ارسال فوری با پیک موتوری شهری (۲ ساعته)", sub: "مناسب خامه، شکلات و سفارشات فوری", fee: 55000 },
  { id: "post_pishtaz", label: "ارسال با پست پیشتاز سراسر کشور", sub: "تحویل ۲ الی ۴ روز کاری همراه با کد رهگیری", fee: 75000 },
  { id: "tipax_freight", label: "ارسال با تیپاکس / باربری شهرستان", sub: "مناسب کارتن‌های حجیم ظروف پلاستیکی و کیسه‌های آرد", fee: 120000 },
];

const PAYMENT_OPTIONS = [
  { id: "shaparak_online", label: "پرداخت اینترنتی با تمام کارت‌های بانکی (درگاه شاپرک)", sub: "تایید آنی و اولویت ارسال" },
  { id: "card_to_card", label: "پرداخت کارت‌به‌کارت و ثبت شماره پیگیری فیش", sub: "واریز مستقیم به کارت فروشگاه" },
  { id: "cod_approved", label: "پرداخت در محل (هنگام تحویل حضوری یا پیک شهری)", sub: "تسویه با کارت‌خوان سیار هنگام تحویل" },
];

export default function CartPage() {
  const {
    lang,
    t,
    cart,
    updateQty,
    removeItem,
    clearCart,
    user,
    company,
    affiliateRef,
    setAffiliateRef,
    setLoginOpen,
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
  const selectedDel = DELIVERY_OPTIONS.find((d) => d.id === deliveryMethod) || DELIVERY_OPTIONS[1];
  const shippingCost =
    deliveryMethod === "in_store_pickup" || couponData?.freeShipping || subtotal >= 2500000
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
        showToast("سفارش شما با موفقیت ثبت شد و به ربات مدیریت اطلاع‌رسانی گردید!");
      }
    } catch {
      setErrorMsg("خطا در ارتباط با سرور");
    } finally {
      setSubmitting(false);
    }
  }

  if (createdOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center">
        <div className="border border-emerald-200 bg-emerald-50/50 rounded-2xl p-8">
          <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-3" />
          <h1 className="text-xl font-extrabold text-dk-high mb-2">سفارش شما با موفقیت ثبت شد!</h1>
          <p className="text-sm text-dk-body mb-4">
            شماره پیگیری سفارش: <strong className="text-brand-primary text-base">#{createdOrder.order_number}</strong>
          </p>
          <div className="bg-white border border-dk-border rounded-xl p-4 text-xs text-right space-y-2 mb-6">
            <div><strong>خریدار:</strong> {createdOrder.customer_name}</div>
            <div><strong>مبلغ کل:</strong> {formatPrice(createdOrder.total_amount, lang)} {t("toman")}</div>
            <div><strong>اعلان خودکار:</strong> پیامک تایید برای شما و گزارش آنی به ربات تلگرام و بله مدیریت ارسال شد.</div>
          </div>
          <div className="flex justify-center gap-3">
            <button onClick={() => window.print()} className="bg-brand-primary text-white font-bold px-5 py-2.5 rounded-lg text-xs flex items-center gap-1.5">
              <Printer className="w-4 h-4" /> چاپ رسید سفارش
            </button>
            <Link href="/account" className="border border-dk-border font-bold px-5 py-2.5 rounded-lg text-xs text-dk-high">
              مشاهده در پنل کاربری
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-3">🛒</div>
        <h1 className="text-lg font-extrabold text-dk-high mb-2">سبد خرید شما خالی است</h1>
        <p className="text-xs text-dk-muted mb-5">محصولات مورد نیاز قنادی خود را از کاتالوگ انتخاب کنید</p>
        <Link href="/products" className="inline-block bg-brand-primary text-white font-extrabold px-6 py-2.5 rounded-lg text-sm">
          مشاهده محصولات فروشگاه
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submitOrder} className="max-w-[1336px] mx-auto px-3 md:px-4 py-6 pb-24">
      <h1 className="text-lg font-extrabold text-dk-high mb-4">سبد خرید و تسویه حساب سریع</h1>

      {errorMsg && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-5">
          {/* Cart Items */}
          <div className="border border-dk-border rounded-xl bg-white divide-y divide-dk-borderLight">
            {cart.map((item) => {
              const isWholesale =
                item.wholesalePrice &&
                (item.qty >= (item.wholesaleMinQty || 5) || user?.customer_tier === "wholesale");
              const unit = isWholesale ? Number(item.wholesalePrice) : item.price;
              return (
                <div key={item.variantId} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="w-16 h-16 rounded-xl bg-dk-page flex items-center justify-center text-3xl shrink-0">
                      {item.emoji}
                    </span>
                    <div>
                      <Link href={`/product/${item.slug}`} className="font-extrabold text-sm text-dk-high hover:text-brand-primary">
                        {item.title}
                      </Link>
                      <div className="text-xs text-dk-muted mt-0.5">{item.variantLabel}</div>
                      {item.expiryDate && (
                        <div className="text-[11px] text-emerald-700 font-bold">
                          🛡️ تاریخ انقضا: {item.expiryDate}
                        </div>
                      )}
                      {isWholesale && (
                        <div className="text-[11px] text-brand-pro font-bold">
                          🟣 قیمت پلکانی همکار اعمال شد!
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="font-extrabold text-sm text-dk-high">
                      {formatPrice(unit * item.qty, lang)} <small>{t("toman")}</small>
                    </div>
                    <div className="flex items-center gap-2 border border-dk-border rounded-lg px-2 py-1 text-brand-primary">
                      <button type="button" onClick={() => updateQty(item.variantId, item.qty + 1)}>
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-extrabold text-xs px-1">{formatPrice(item.qty, lang)}</span>
                      <button
                        type="button"
                        onClick={() => (item.qty === 1 ? removeItem(item.variantId) : updateQty(item.variantId, item.qty - 1))}
                      >
                        {item.qty === 1 ? <Trash2 className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Delivery Method Selector (Feature #11) */}
          <div className="border border-dk-border rounded-xl bg-white p-5">
            <h2 className="font-extrabold text-sm text-dk-high mb-3 flex items-center gap-2">
              <Truck className="w-4 h-4 text-brand-primary" />
              ۱. {t("deliveryMethods")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {DELIVERY_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={`border rounded-xl p-3 cursor-pointer flex items-start gap-2.5 transition ${
                    deliveryMethod === opt.id
                      ? "border-2 border-brand-primary bg-brand-primarySoft/50"
                      : "border-dk-border hover:bg-dk-page"
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    checked={deliveryMethod === opt.id}
                    onChange={() => setDeliveryMethod(opt.id)}
                    className="mt-1 accent-[#D97218]"
                  />
                  <div className="text-xs">
                    <div className="font-extrabold text-dk-high">{opt.label}</div>
                    <div className="text-dk-muted mt-0.5">{opt.sub}</div>
                    <div className="text-brand-fresh font-bold mt-1">
                      {opt.fee === 0 ? "رایگان" : `${formatPrice(opt.fee, lang)} تومان`}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Customer Info & Address */}
          <div className="border border-dk-border rounded-xl bg-white p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-sm text-dk-high flex items-center gap-2">
                <Store className="w-4 h-4 text-brand-primary" />
                ۲. مشخصات تحویل‌گیرنده
              </h2>
              {!user && (
                <button
                  type="button"
                  onClick={() => setLoginOpen(true)}
                  className="text-xs font-bold text-brand-fresh hover:underline"
                >
                  ورود سریع پیامکی (اعمال تخفیف رده مشتری)
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="نام و نام خانوادگی / نام کارگاه *"
                className="border border-dk-border rounded-lg px-3 py-2.5 outline-none focus:border-brand-primary"
              />
              <input
                required
                dir="ltr"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="09123456789 *"
                className="border border-dk-border rounded-lg px-3 py-2.5 outline-none focus:border-brand-primary"
              />
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="شهر *"
                className="border border-dk-border rounded-lg px-3 py-2.5 outline-none focus:border-brand-primary"
              />
            </div>
            {deliveryMethod !== "in_store_pickup" && (
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="نشانی دقیق پستی (خیابان، کوچه، پلاک، واحد) *"
                className="mt-3 w-full border border-dk-border rounded-lg px-3 py-2.5 text-xs outline-none focus:border-brand-primary"
              />
            )}
          </div>

          {/* Payment Method Selector (Feature #10) */}
          <div className="border border-dk-border rounded-xl bg-white p-5">
            <h2 className="font-extrabold text-sm text-dk-high mb-3 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-brand-primary" />
              ۳. {t("paymentMethods")}
            </h2>
            <div className="space-y-2.5">
              {PAYMENT_OPTIONS.map((pm) => (
                <label
                  key={pm.id}
                  className={`border rounded-xl p-3 cursor-pointer flex items-start gap-2.5 ${
                    paymentMethod === pm.id
                      ? "border-2 border-brand-primary bg-brand-primarySoft/50"
                      : "border-dk-border"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === pm.id}
                    onChange={() => setPaymentMethod(pm.id)}
                    className="mt-1 accent-[#D97218]"
                  />
                  <div className="text-xs">
                    <div className="font-extrabold text-dk-high">{pm.label}</div>
                    <div className="text-dk-muted">{pm.sub}</div>
                  </div>
                </label>
              ))}
            </div>
            {paymentMethod === "card_to_card" && (
              <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs space-y-2">
                <div>
                  شماره کارت فروشگاه: <strong dir="ltr">{company?.card_to_card_number || "6037-9975-1234-5678"}</strong> ({company?.card_to_card_owner || "گسترش پلاستیک"})
                </div>
                <input
                  value={receiptRef}
                  onChange={(e) => setReceiptRef(e.target.value)}
                  placeholder="شماره پیگیری یا ۴ رقم آخر کارت واریزکننده"
                  className="w-full border border-dk-border bg-white rounded-lg px-3 py-2 outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Sticky Order Summary Box */}
        <aside className="bg-dk-buybox border border-dk-border rounded-xl p-5 h-fit lg:sticky lg:top-32 space-y-4 text-xs">
          <h3 className="font-extrabold text-sm text-dk-high">خلاصه سفارش</h3>

          {/* Coupon Input (Feature #8) */}
          <div className="flex gap-2">
            <input
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="کد تخفیف (مثال: GOSTARESH10)"
              className="flex-1 border border-dk-border bg-white rounded-lg px-2.5 py-2 outline-none"
            />
            <button
              type="button"
              onClick={applyCoupon}
              className="bg-dk-main text-white font-bold px-3 rounded-lg"
            >
              اعمال
            </button>
          </div>

          {/* Affiliate Code Input (Feature #3) */}
          <div>
            <label className="text-[11px] text-dk-muted block mb-1">کد معرف همکاری در فروش (اختیاری):</label>
            <input
              value={affiliateRef}
              onChange={(e) => setAffiliateRef(e.target.value)}
              placeholder="مثال: CHEFELHAM"
              className="w-full border border-dk-border bg-white rounded-lg px-2.5 py-2 outline-none"
              dir="ltr"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-dk-border">
            <div className="flex justify-between">
              <span className="text-dk-muted">جمع کل کالاها:</span>
              <strong>{formatPrice(subtotal, lang)} {t("toman")}</strong>
            </div>
            {tierDiscount > 0 && (
              <div className="flex justify-between text-brand-pro font-bold">
                <span>تخفیف رده ({TIER_META[user?.customer_tier || "home"]?.fa}):</span>
                <span>{formatPrice(tierDiscount, lang)}-</span>
              </div>
            )}
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>تخفیف کد ({couponData?.code}):</span>
                <span>{formatPrice(couponDiscount, lang)}-</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-dk-muted">هزینه ارسال:</span>
              <span className="font-bold text-brand-fresh">
                {shippingCost === 0 ? "رایگان" : `${formatPrice(shippingCost, lang)} ${t("toman")}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-dk-high pt-2 border-t border-dk-border">
              <span>مبلغ قابل پرداخت:</span>
              <span>{formatPrice(totalAmount, lang)} {t("toman")}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand-primary hover:bg-brand-primaryDark text-white font-extrabold py-3.5 rounded-lg text-sm transition"
          >
            {submitting ? "در حال ثبت سفارش..." : "تایید و ثبت نهایی سفارش"}
          </button>
        </aside>
      </div>
    </form>
  );
}
