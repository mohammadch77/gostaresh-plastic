"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Printer, Save, Truck, FileSpreadsheet, X, CheckSquare } from "lucide-react";
import { formatPrice } from "@/lib/i18n";
import {
  AdminOrder,
  DELIVERY_LABELS,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_META,
} from "./AdminTypes";

interface Props {
  showToast: (msg: string) => void;
  onChanged: () => void;
}

export function AdminOrdersTab({ showToast, onChanged }: Props) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<
    Record<number, { status: string; payment_status: string; tracking_code: string }>
  >({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [printOrder, setPrintOrder] = useState<AdminOrder | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/orders");
      if (res.ok) {
        const d = await res.json();
        setOrders(d.orders || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const getDraft = (o: AdminOrder) =>
    drafts[o.id] || {
      status: o.status,
      payment_status: o.payment_status,
      tracking_code: o.tracking_code || "",
    };

  const setDraft = (
    o: AdminOrder,
    patch: Partial<{ status: string; payment_status: string; tracking_code: string }>
  ) => {
    setDrafts((prev) => ({ ...prev, [o.id]: { ...getDraft(o), ...patch } }));
  };

  const handleSave = async (o: AdminOrder) => {
    setSavingId(o.id);
    const d = getDraft(o);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: o.id, ...d }),
      });
      const json = await res.json();
      if (res.ok) {
        showToast(`سفارش #${o.order_number} بروزرسانی شد و پیامک اطلاع‌رسانی در لاگ ثبت شد`);
        loadOrders();
        onChanged();
      } else {
        showToast(json.error || "خطا در بروزرسانی سفارش");
      }
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-dk-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-base font-extrabold text-dk-main">
            مدیریت سفارش‌ها، تایید پرداخت و چاپ برچسب ارسال انبار
          </h1>
          <p className="text-xs text-dk-muted mt-0.5">
            با هر تغییر وضعیت، پیامک اطلاع‌رسانی مشتری و گزارش ربات تلگرام/بله به‌صورت خودکار ثبت می‌شود
          </p>
        </div>
        <a
          href="/api/admin/export?type=orders"
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
        >
          <FileSpreadsheet className="w-4 h-4" />
          خروجی اکسل سفارشات
        </a>
      </div>

      <div className="space-y-3 no-print">
        {loading ? (
          <div className="bg-white border border-dk-border rounded-2xl p-10 text-center text-xs text-dk-muted">
            در حال بارگذاری سفارش‌ها...
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white border border-dk-border rounded-2xl p-10 text-center text-xs text-dk-muted">
            سفارشی ثبت نشده است.
          </div>
        ) : (
          orders.map((o) => {
            const draft = getDraft(o);
            const st = ORDER_STATUS_META[o.status] || {
              label: o.status,
              cls: "bg-slate-100 text-slate-700 border-slate-200",
            };
            return (
              <div key={o.id} className="bg-white border border-dk-border rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dk-borderLight">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-black text-sm text-dk-main">سفارش #{o.order_number}</span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${st.cls}`}>
                      {st.label}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-lg bg-dk-surface text-dk-body">
                      {PAYMENT_METHOD_LABELS[o.payment_method] || o.payment_method}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-lg bg-teal-50 text-teal-700 inline-flex items-center gap-1">
                      <Truck className="w-3 h-3" />
                      {DELIVERY_LABELS[o.delivery_method] || o.delivery_method}
                    </span>
                    {o.affiliate_code && (
                      <span className="text-[11px] px-2 py-0.5 rounded-lg bg-violet-50 text-violet-700 font-bold">
                        معرف: {o.affiliate_code}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-sm text-brand-primary">
                      {formatPrice(o.total_amount)} تومان
                    </span>
                    <button
                      onClick={() => setPrintOrder(o)}
                      className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl border border-dk-border hover:bg-dk-bg text-dk-main"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      چاپ فاکتور و برچسب پستی
                    </button>
                  </div>
                </div>

                {/* Customer + Items */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
                  <div className="lg:col-span-5 bg-dk-bg rounded-xl p-3 space-y-1">
                    <div className="font-bold text-dk-main">
                      گیرنده: {o.customer_name} ({o.customer_phone})
                    </div>
                    <div className="text-dk-body">
                      نشانی: {o.city}، {o.address}
                    </div>
                    {o.payment_ref && (
                      <div className="text-[11px] text-emerald-700 font-bold">
                        کد پیگیری فیش / پرداخت: {o.payment_ref}
                      </div>
                    )}
                    {o.note && <div className="text-[11px] text-dk-muted">توضیح مشتری: {o.note}</div>}
                  </div>

                  <div className="lg:col-span-7 bg-dk-bg rounded-xl p-3">
                    <div className="font-bold text-dk-muted mb-1.5">اقلام سفارش:</div>
                    <div className="space-y-1">
                      {(o.items || []).map((it) => (
                        <div key={it.id} className="flex items-center justify-between text-[11px]">
                          <span className="text-dk-main font-medium">
                            {it.title_fa} ({it.variant_label}) × <strong>{it.qty}</strong>
                          </span>
                          <span className="font-bold text-dk-main">{formatPrice(it.line_total)} ت</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-end gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] text-dk-muted font-bold mb-1">وضعیت ارسال</label>
                    <select
                      value={draft.status}
                      onChange={(e) => setDraft(o, { status: e.target.value })}
                      className="border border-dk-border rounded-xl px-3 py-1.5 text-xs bg-white font-bold"
                    >
                      {Object.entries(ORDER_STATUS_META).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-dk-muted font-bold mb-1">وضعیت پرداخت</label>
                    <select
                      value={draft.payment_status}
                      onChange={(e) => setDraft(o, { payment_status: e.target.value })}
                      className="border border-dk-border rounded-xl px-3 py-1.5 text-xs bg-white font-bold"
                    >
                      {Object.entries(PAYMENT_STATUS_META).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex-1 min-w-[180px]">
                    <label className="block text-[11px] text-dk-muted font-bold mb-1">
                      کد رهگیری پست / تیپاکس / نام پیک
                    </label>
                    <input
                      value={draft.tracking_code}
                      onChange={(e) => setDraft(o, { tracking_code: e.target.value })}
                      placeholder="مثلاً: 194850002481203"
                      className="w-full border border-dk-border rounded-xl px-3 py-1.5 text-xs outline-none focus:border-brand-primary font-mono"
                    />
                  </div>

                  <button
                    disabled={savingId === o.id}
                    onClick={() => handleSave(o)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-brand-primary text-white text-xs font-bold hover:bg-brand-primaryDark disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingId === o.id ? "در حال ذخیره..." : "ثبت و ارسال پیامک"}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Printable Invoice + Warehouse Packing List + Shipping Label Modal */}
      {printOrder && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-dk-borderLight no-print">
              <h3 className="font-extrabold text-sm text-dk-main">
                چاپ برچسب پستی و لیست جمع‌آوری انبار — سفارش #{printOrder.order_number}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-brand-primary text-white text-xs font-bold"
                >
                  <Printer className="w-4 h-4" />
                  چاپ مستقیم (Print)
                </button>
                <button
                  onClick={() => setPrintOrder(null)}
                  className="p-1.5 rounded-lg hover:bg-dk-surface"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Area */}
            <div className="border-2 border-dashed border-dk-main rounded-xl p-5 space-y-4 text-xs">
              <div className="flex items-start justify-between border-b border-dk-border pb-3">
                <div>
                  <div className="text-lg font-black text-brand-espresso">
                    گسترش پلاستیک — برچسب ارسال و فاکتور انبار
                  </div>
                  <div className="text-[11px] text-dk-body mt-1">
                    تلفن پشتیبانی و فروش: 021-55667788 • 09123456789
                  </div>
                </div>
                <div className="text-left">
                  <div className="font-black text-sm">#{printOrder.order_number}</div>
                  <div className="text-[11px] text-dk-muted">
                    روش ارسال: {DELIVERY_LABELS[printOrder.delivery_method] || printOrder.delivery_method}
                  </div>
                  {printOrder.tracking_code && (
                    <div className="text-[11px] font-mono font-bold mt-0.5">
                      کد رهگیری: {printOrder.tracking_code}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-dk-bg rounded-xl p-3">
                <div>
                  <div className="font-extrabold text-dk-main mb-1">مشخصات گیرنده:</div>
                  <div>نام: {printOrder.customer_name}</div>
                  <div>تلفن: {printOrder.customer_phone}</div>
                  <div>
                    نشانی: {printOrder.city} — {printOrder.address}
                  </div>
                  {printOrder.postal_code && <div>کد پستی: {printOrder.postal_code}</div>}
                </div>
                <div className="flex items-center justify-end">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/api/qr?format=svg&url=${encodeURIComponent(
                      `ORDER:${printOrder.order_number}|TEL:${printOrder.customer_phone}`
                    )}`}
                    alt="QR سفارش"
                    className="w-24 h-24 border border-dk-border rounded-lg bg-white p-1"
                  />
                </div>
              </div>

              <div>
                <div className="font-extrabold text-dk-main mb-2 flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-brand-primary" />
                  چک‌لیست جمع‌آوری اقلام از انبار:
                </div>
                <table className="w-full border border-dk-border">
                  <thead className="bg-dk-bg">
                    <tr>
                      <th className="py-2 px-2 text-right border-b border-dk-border">چک</th>
                      <th className="py-2 px-2 text-right border-b border-dk-border">شرح کالا و تنوع</th>
                      <th className="py-2 px-2 text-center border-b border-dk-border">کد SKU</th>
                      <th className="py-2 px-2 text-center border-b border-dk-border">تعداد</th>
                      <th className="py-2 px-2 text-left border-b border-dk-border">مبلغ کل</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dk-borderLight">
                    {(printOrder.items || []).map((it) => (
                      <tr key={it.id}>
                        <td className="py-2 px-2">☐</td>
                        <td className="py-2 px-2 font-bold">
                          {it.title_fa} — {it.variant_label}
                        </td>
                        <td className="py-2 px-2 text-center font-mono">{it.sku}</td>
                        <td className="py-2 px-2 text-center font-black">{it.qty}</td>
                        <td className="py-2 px-2 text-left font-bold">{formatPrice(it.line_total)} ت</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap justify-between items-center pt-2 border-t border-dk-border font-bold">
                <div>
                  روش پرداخت: {PAYMENT_METHOD_LABELS[printOrder.payment_method] || printOrder.payment_method} (
                  {PAYMENT_STATUS_META[printOrder.payment_status] || printOrder.payment_status})
                </div>
                <div className="text-sm font-black text-brand-espresso">
                  جمع کل قابل پرداخت: {formatPrice(printOrder.total_amount)} تومان
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
