"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, LogOut, User, Package, Printer } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, TIER_META } from "@/lib/i18n";

interface UserOrder {
  id: number;
  order_number: string;
  status: string;
  payment_method: string;
  delivery_method: string;
  tracking_code: string;
  total_amount: string;
  created_at: string;
  items: Array<{
    product_id: number;
    variant_id: number;
    product_title: string;
    variant_label: string;
    qty: number;
    unit_price: string;
  }>;
}

export default function AccountPage() {
  const { lang, t, user, logout, setLoginOpen, addToCart, showToast } = useStore();
  const router = useRouter();
  const [orders, setOrders] = useState<UserOrder[]>([]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <User className="w-12 h-12 text-brand-primary mx-auto mb-3" />
        <h1 className="text-lg font-extrabold text-dk-high mb-2">ورود به حساب کاربری گسترش پلاستیک</h1>
        <p className="text-xs text-dk-muted mb-5">برای مشاهده رده کاربری، پیگیری سفارشات و خرید دوباره سریع با پیامک وارد شوید.</p>
        <button
          onClick={() => setLoginOpen(true)}
          className="bg-brand-primary text-white font-extrabold px-6 py-2.5 rounded-lg text-sm"
        >
          ورود سریع با کد پیامکی (OTP)
        </button>
      </div>
    );
  }

  const tier = TIER_META[user.customer_tier] || TIER_META.home;

  function handleReorder(o: UserOrder) {
    for (const it of o.items) {
      if (!it.variant_id) continue;
      addToCart(
        {
          productId: it.product_id || 0,
          variantId: it.variant_id,
          slug: "",
          title: it.product_title,
          variantLabel: it.variant_label,
          emoji: "🧁",
          price: Number(it.unit_price),
        },
        it.qty
      );
    }
    showToast(`اقلام سفارش #${o.order_number} به سبد خرید اضافه شد!`);
    router.push("/cart");
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 py-6 pb-24 space-y-6">
      <div className="border border-dk-border rounded-2xl p-5 bg-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-lg font-extrabold text-dk-high">{user.full_name || user.phone}</div>
          <div className="text-xs text-dk-muted mt-1" dir="ltr">{user.phone}</div>
          <div className="mt-2 inline-flex items-center gap-2 bg-brand-proSoft text-brand-pro px-3 py-1 rounded-full text-xs font-extrabold">
            رده کاربری شما: {tier.fa} ({Number(user.tier_discount_percent || tier.discount)}٪ تخفیف دائمی)
          </div>
        </div>
        <button
          onClick={logout}
          className="border border-red-200 text-red-600 hover:bg-red-50 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-1.5"
        >
          <LogOut className="w-4 h-4" /> خروج از حساب
        </button>
      </div>

      <div className="border border-dk-border rounded-2xl p-5 bg-white">
        <h2 className="font-extrabold text-base text-dk-high mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-brand-primary" />
          تاریخچه سفارش‌ها و خرید دوباره سریع (Re-Order)
        </h2>

        {orders.length === 0 ? (
          <div className="text-xs text-dk-muted py-8 text-center">هنوز سفارشی ثبت نکرده‌اید.</div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <div key={o.id} className="border border-dk-borderLight rounded-xl p-4 bg-dk-page/40">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-dk-borderLight text-xs">
                  <div className="font-extrabold text-dk-high">سفارش #{o.order_number}</div>
                  <div className="flex items-center gap-3">
                    <span className="bg-brand-primarySoft text-brand-primaryDark px-2.5 py-0.5 rounded-full font-bold">
                      وضعیت: {o.status}
                    </span>
                    {o.tracking_code && (
                      <span className="text-brand-fresh font-bold">کد رهگیری: {o.tracking_code}</span>
                    )}
                    <strong className="text-sm">{formatPrice(o.total_amount, lang)} {t("toman")}</strong>
                  </div>
                </div>
                <div className="text-xs text-dk-body space-y-1 mb-3">
                  {o.items.map((it, idx) => (
                    <div key={idx}>
                      • {it.product_title} ({it.variant_label}) × {it.qty}
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReorder(o)}
                    className="bg-brand-primary text-white font-bold px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> {t("reorder")}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="border border-dk-border bg-white font-bold px-3.5 py-1.5 rounded-lg text-xs flex items-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" /> چاپ فاکتور
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
