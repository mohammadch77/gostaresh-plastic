"use client";

import React, { useState } from "react";
import { Handshake, Copy, CheckCircle2, QrCode, Search } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice } from "@/lib/i18n";

interface AffiliateRecord {
  id: number;
  full_name: string;
  phone: string;
  ref_code: string;
  commission_percent: string;
  total_sales: string;
  total_commission: string;
  paid_commission: string;
  orders_count: number;
  status: string;
}

export default function AffiliatePage() {
  const { lang, showToast } = useStore();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [refCode, setRefCode] = useState("");
  const [iban, setIban] = useState("");
  const [lookupPhone, setLookupPhone] = useState("");
  const [affiliate, setAffiliate] = useState<AffiliateRecord | null>(null);
  const [err, setErr] = useState("");

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const r = await fetch("/api/affiliates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, phone, refCode, iban }),
    });
    const d = await r.json();
    if (!r.ok) setErr(d.error || "خطا در ثبت‌نام");
    else {
      setAffiliate(d.affiliate);
      showToast("حساب همکاری در فروش شما فعال شد!");
    }
  }

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const r = await fetch(`/api/affiliates?phone=${encodeURIComponent(lookupPhone)}`);
    const d = await r.json();
    if (!r.ok) setErr(d.error || "یافت نشد");
    else setAffiliate(d.affiliate);
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "http://193.242.208.208:8510";
  const shareLink = affiliate ? `${origin}/?ref=${affiliate.ref_code}` : "";

  return (
    <div className="max-w-[1100px] mx-auto px-4 py-8 pb-24">
      <div className="rounded-2xl bg-gradient-to-l from-[#3B1D0E] to-[#7C3AED] text-white p-7 mb-7">
        <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-xs font-bold mb-3">
          <Handshake className="w-4 h-4" />
          سیستم همکاری در فروش (بازاریابی پورسانتی گسترش پلاستیک)
        </span>
        <h1 className="text-2xl font-extrabold mb-2">
          بدون سرمایه، از معرفی مشتریان لوازم قنادی درآمد ماهانه دائمی بسازید!
        </h1>
        <p className="text-xs md:text-sm text-white/90 leading-7 max-w-3xl">
          این سیستم مخصوص <strong>قنادها، مربیان آموزش شیرینی‌پزی، پیج‌های اینستاگرام و بله و بازاریاب‌ها</strong> طراحی شده است. کافی است ثبت‌نام رایگان کنید و لینک یا کد معرف خود را در استوری، کانال یا گروه هنرجویانتان بگذارید؛ هر کسی با لینک یا کد شما از سایت گسترش پلاستیک خرید کند، پورسانت فروش به‌طور خودکار در حساب شما ثبت می‌شود.
        </p>
      </div>

      {/* Simple 3-Step Visual Guide */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 text-xs">
        <div className="border border-dk-border rounded-xl p-4 bg-white">
          <div className="text-2xl font-extrabold text-brand-primary mb-1">۱. ثبت‌نام رایگان در ۳۰ ثانیه</div>
          <p className="text-dk-body leading-6">نام و موبایل خود را وارد کنید و بلافاصله کد معرف و لینک اختصاصی و QR Code خود را تحویل بگیرید.</p>
        </div>
        <div className="border border-dk-border rounded-xl p-4 bg-white">
          <div className="text-2xl font-extrabold text-brand-fresh mb-1">۲. اشتراک‌گذاری با هنرجو یا مشتری</div>
          <p className="text-dk-body leading-6">لینک اختصاصی را در بله، تلگرام، اینستاگرام یا روی کارت آموزشگاه قرار دهید.</p>
        </div>
        <div className="border border-dk-border rounded-xl p-4 bg-white">
          <div className="text-2xl font-extrabold text-brand-pro mb-1">۳. محاسبه خودکار ۵٪ تا ۸٪ پورسانت</div>
          <p className="text-dk-body leading-6">پس از هر خرید موفق مشتریان معرفی‌شده، سهم پورسانت شما لحظه‌ای محاسبه شده و به شماره شبایتان واریز می‌گردد.</p>
        </div>
      </div>

      {err && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">{err}</div>
      )}

      {affiliate && (
        <div className="mb-8 border-2 border-brand-pro rounded-2xl bg-brand-proSoft/40 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 font-extrabold text-base text-dk-high">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              پنل همکار: {affiliate.full_name} (کد: {affiliate.ref_code})
            </div>
            <span className="bg-brand-pro text-white text-xs font-bold px-3 py-1 rounded-full">
              نرخ پورسانت: {affiliate.commission_percent}٪
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5 text-xs">
            <div className="bg-white border border-dk-border rounded-xl p-3">
              <div className="text-dk-muted">تعداد سفارش‌های معرفی‌شده</div>
              <div className="text-lg font-extrabold mt-1">{formatPrice(affiliate.orders_count, lang)}</div>
            </div>
            <div className="bg-white border border-dk-border rounded-xl p-3">
              <div className="text-dk-muted">مجموع فروش ایجادشده</div>
              <div className="text-lg font-extrabold mt-1">{formatPrice(affiliate.total_sales, lang)} ت</div>
            </div>
            <div className="bg-white border border-dk-border rounded-xl p-3">
              <div className="text-dk-muted">کل پورسانت کسب‌شده</div>
              <div className="text-lg font-extrabold text-emerald-700 mt-1">{formatPrice(affiliate.total_commission, lang)} ت</div>
            </div>
            <div className="bg-white border border-dk-border rounded-xl p-3">
              <div className="text-dk-muted">مانده قابل تسویه</div>
              <div className="text-lg font-extrabold text-brand-primary mt-1">
                {formatPrice(Number(affiliate.total_commission) - Number(affiliate.paid_commission), lang)} ت
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 bg-white border border-dk-border rounded-xl p-4">
            <div className="flex-1 min-w-[240px]">
              <div className="text-xs font-bold text-dk-muted mb-1">لینک اختصاصی همکاری در فروش شما:</div>
              <div className="flex gap-2">
                <input readOnly value={shareLink} dir="ltr" className="flex-1 bg-dk-input rounded-lg px-3 py-2 text-xs font-mono" />
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(shareLink);
                    showToast("لینک اختصاصی همکاری کپی شد!");
                  }}
                  className="bg-brand-pro text-white px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> کپی
                </button>
              </div>
            </div>
            <div className="text-center">
              <img src={`/api/qr?url=${encodeURIComponent(shareLink)}&format=svg`} alt="Affiliate QR" className="w-20 h-20 border rounded-lg p-1" />
              <span className="text-[10px] text-dk-muted flex items-center justify-center gap-0.5 mt-1">
                <QrCode className="w-3 h-3" /> QR معرف شما
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleRegister} className="border border-dk-border rounded-2xl p-6 bg-white space-y-3 text-xs">
          <h2 className="font-extrabold text-base text-dk-high">ثبت‌نام سریع همکار / بازاریاب جدید</h2>
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="نام و نام خانوادگی یا نام پیج/آموزشگاه *" className="w-full border border-dk-border rounded-lg px-3 py-2.5 outline-none" />
          <input required dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09123456789 *" className="w-full border border-dk-border rounded-lg px-3 py-2.5 outline-none" />
          <input dir="ltr" value={refCode} onChange={(e) => setRefCode(e.target.value)} placeholder="کد معرف دلخواه انگلیسی (مثال: CHEFALI)" className="w-full border border-dk-border rounded-lg px-3 py-2.5 outline-none" />
          <input dir="ltr" value={iban} onChange={(e) => setIban(e.target.value)} placeholder="شماره شبا جهت واریز پورسانت (اختیاری)" className="w-full border border-dk-border rounded-lg px-3 py-2.5 outline-none" />
          <button className="w-full bg-brand-primary text-white font-extrabold py-3 rounded-lg text-sm">
            دریافت فوری کد و لینک اختصاصی
          </button>
        </form>

        <form onSubmit={handleLookup} className="border border-dk-border rounded-2xl p-6 bg-dk-page space-y-3 text-xs h-fit">
          <h2 className="font-extrabold text-base text-dk-high flex items-center gap-1.5">
            <Search className="w-4 h-4 text-brand-fresh" />
            مشاهده آمار فروش و پورسانت همکاران فعلی
          </h2>
          <p className="text-dk-muted">شماره موبایل ثبت‌نام‌شده خود را وارد کنید (نمونه آزمایشی: <code>09128881122</code>)</p>
          <input required dir="ltr" value={lookupPhone} onChange={(e) => setLookupPhone(e.target.value)} placeholder="09128881122" className="w-full border border-dk-border bg-white rounded-lg px-3 py-2.5 outline-none" />
          <button className="w-full bg-brand-fresh text-white font-extrabold py-3 rounded-lg text-sm">
            استعلام گزارش پورسانت من
          </button>
        </form>
      </div>
    </div>
  );
}
