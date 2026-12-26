"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Store,
  Receipt,
  MapPin,
  FileText,
  RotateCcw,
  LogOut,
  Truck,
  CheckCircle2,
  CornerUpLeft,
  Printer,
  Award,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice, TIER_META } from "@/lib/i18n";
import { getProductImage } from "@/lib/productImages";

interface OrderItemRow {
  id: number;
  product_id: number;
  variant_id: number;
  title_fa: string;
  variant_label: string;
  qty: number;
  unit_price: string;
  line_total: string;
}

interface OrderRow {
  id: number;
  order_number: string;
  status: string;
  payment_method: string;
  delivery_method: string;
  tracking_code: string | null;
  total_amount: string;
  created_at: string;
  items: OrderItemRow[];
}

export default function AccountPage() {
  const { user, logout, setLoginOpen, addToCart, showToast } = useStore();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [tab, setTab] = useState<"active" | "delivered" | "cancelled">("active");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-violet-tint text-club-violet mx-auto flex items-center justify-center">
          <Store className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-extrabold text-light-on-surface">ورود به حساب کاربری</h1>
        <p className="text-sm text-light-on-surface-variant">
          برای مشاهده سفارش‌ها، فاکتورهای رسمی، امتیاز باشگاه قنادان و خرید مجدد یک‌کلیکی وارد شوید.
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={() => setLoginOpen(true)}
            className="bg-light-primary text-white px-6 py-2.5 rounded-lg text-sm font-bold"
          >
            ورود سریع با پیامک
          </button>
          <Link href="/login" className="border border-light-outline-variant px-5 py-2.5 rounded-lg text-sm font-bold">
            صفحه ورود اختصاصی
          </Link>
        </div>
      </div>
    );
  }

  const tier = TIER_META[user.customer_tier] || TIER_META.home;
  const activeOrders = orders.filter((o) => ["pending", "preparing", "packed", "shipped"].includes(o.status));
  const deliveredOrders = orders.filter((o) => o.status === "delivered");
  const cancelledOrders = orders.filter((o) => o.status === "cancelled");
  const shownOrders =
    tab === "active" ? (activeOrders.length ? activeOrders : orders) : tab === "delivered" ? deliveredOrders : cancelledOrders;

  const handleReorder = (o: OrderRow) => {
    for (const it of o.items || []) {
      addToCart(
        {
          productId: it.product_id,
          variantId: it.variant_id,
          slug: "",
          title: it.title_fa,
          variantLabel: it.variant_label,
          emoji: "🧁",
          price: Number(it.unit_price),
        },
        it.qty
      );
    }
    showToast(`اقلام سفارش #${o.order_number} مجدداً به سبد خرید اضافه شد`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right Sidebar (Stitch _11 Account Navigation) */}
        <aside className="lg:col-span-3 bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3 border-b border-light-outline-variant pb-4">
            <div className="w-12 h-12 rounded-full bg-violet-tint text-club-violet flex items-center justify-center shrink-0">
              <Store className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm text-light-on-surface truncate">
                {user.full_name || "کاربر گسترش پلاستیک"}
              </div>
              <div className="text-xs text-light-on-surface-variant tabular-nums" dir="ltr">
                {user.phone}
              </div>
            </div>
          </div>

          <div className="bg-violet-tint rounded-lg p-3 flex items-center justify-between text-xs">
            <span className="font-bold text-club-violet">رده: {tier.fa}</span>
            <span className="font-extrabold text-club-violet tabular-nums">
              {Number(user.tier_discount_percent || tier.discount)}٪ تخفیف
            </span>
          </div>

          <nav className="flex flex-col gap-1 text-sm">
            <Link href="/account" className="flex items-center gap-2.5 p-2.5 rounded-lg bg-saffron-tint text-light-primary font-bold">
              <Receipt className="w-4 h-4" />
              <span>سفارش‌های من</span>
            </Link>
            <Link href="/wholesale" className="flex items-center gap-2.5 p-2.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-low">
              <Award className="w-4 h-4 text-club-violet" />
              <span>باشگاه قنادان و خرید عمده</span>
            </Link>
            <Link href="/affiliate" className="flex items-center gap-2.5 p-2.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-low">
              <FileText className="w-4 h-4" />
              <span>پنل همکاری در فروش</span>
            </Link>
            <Link href="/contact" className="flex items-center gap-2.5 p-2.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-low">
              <MapPin className="w-4 h-4" />
              <span>آدرس مغازه و پشتیبانی</span>
            </Link>
            <button
              onClick={logout}
              className="flex items-center gap-2.5 p-2.5 rounded-lg text-red-600 hover:bg-red-50 text-right"
            >
              <LogOut className="w-4 h-4" />
              <span>خروج از حساب</span>
            </button>
          </nav>
        </aside>

        {/* Main Content (Stitch _11 Orders Summary & Cards) */}
        <div className="lg:col-span-9 flex flex-col gap-5">
          <section className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
            <h1 className="text-lg font-extrabold text-light-on-surface">سفارش‌های من</h1>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setTab("active")}
                className={`rounded-xl p-4 flex items-center gap-3 text-right transition ${
                  tab === "active"
                    ? "bg-saffron-tint border-2 border-light-primary"
                    : "bg-light-surface border border-light-outline-variant hover:bg-light-surface-low"
                }`}
              >
                <Truck className="w-6 h-6 text-light-primary shrink-0" />
                <div>
                  <div className="font-extrabold text-sm text-light-on-surface tabular-nums">
                    {activeOrders.length} سفارش
                  </div>
                  <div className="text-xs text-light-on-surface-variant">جاری (در حال ارسال)</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTab("delivered")}
                className={`rounded-xl p-4 flex items-center gap-3 text-right transition ${
                  tab === "delivered"
                    ? "bg-teal-tint border-2 border-light-tertiary"
                    : "bg-light-surface border border-light-outline-variant hover:bg-light-surface-low"
                }`}
              >
                <CheckCircle2 className="w-6 h-6 text-light-tertiary shrink-0" />
                <div>
                  <div className="font-extrabold text-sm text-light-on-surface tabular-nums">
                    {deliveredOrders.length} سفارش
                  </div>
                  <div className="text-xs text-light-on-surface-variant">تحویل‌شده</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTab("cancelled")}
                className={`rounded-xl p-4 flex items-center gap-3 text-right transition ${
                  tab === "cancelled"
                    ? "bg-light-surface-container border-2 border-light-outline"
                    : "bg-light-surface border border-light-outline-variant hover:bg-light-surface-low"
                }`}
              >
                <CornerUpLeft className="w-6 h-6 text-light-on-surface-variant shrink-0" />
                <div>
                  <div className="font-extrabold text-sm text-light-on-surface tabular-nums">
                    {cancelledOrders.length} سفارش
                  </div>
                  <div className="text-xs text-light-on-surface-variant">لغو شده / مرجوعی</div>
                </div>
              </button>
            </div>
          </section>

          {/* Orders List */}
          <section className="flex flex-col gap-3.5">
            {loading ? (
              <div className="bg-light-surface border border-light-outline-variant rounded-xl p-8 text-center text-xs text-light-on-surface-variant">
                در حال بارگذاری سفارش‌ها...
              </div>
            ) : shownOrders.length === 0 ? (
              <div className="bg-light-surface border border-light-outline-variant rounded-xl p-8 text-center text-xs text-light-on-surface-variant">
                سفارشی در این بخش ثبت نشده است.
              </div>
            ) : (
              shownOrders.map((o) => (
                <article
                  key={o.id}
                  className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span
                        className={`px-3 py-1 rounded-full font-bold ${
                          o.status === "delivered"
                            ? "bg-teal-tint text-on-freshness-teal"
                            : "bg-saffron-tint text-light-primary"
                        }`}
                      >
                        {o.status === "delivered" ? "تحویل‌شده" : "در حال پردازش / ارسال"}
                      </span>
                      <span className="text-light-on-surface-variant tabular-nums">
                        کد سفارش: <strong className="font-mono text-light-on-surface">#{o.order_number}</strong>
                      </span>
                      {o.tracking_code && (
                        <span className="text-light-tertiary font-mono font-bold">
                          رهگیری: {o.tracking_code}
                        </span>
                      )}
                    </div>
                    <span className="text-base font-extrabold text-light-on-surface tabular-nums">
                      {formatPrice(o.total_amount)} تومان
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2 overflow-x-auto">
                      {(o.items || []).slice(0, 5).map((it) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={it.id}
                          src={getProductImage("", it.title_fa)}
                          alt={it.title_fa}
                          title={`${it.title_fa} × ${it.qty}`}
                          className="w-14 h-14 rounded-lg object-cover border border-light-outline-variant shrink-0"
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2 no-print">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-1 border border-light-outline-variant px-3.5 py-2 rounded-lg text-xs font-bold text-light-on-surface hover:bg-light-surface-low"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        مشاهده فاکتور
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorder(o)}
                        className="inline-flex items-center gap-1 border border-light-primary text-light-primary px-3.5 py-2 rounded-lg text-xs font-bold hover:bg-saffron-tint"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        خرید مجدد
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
