"use client";

import React, { useState } from "react";
import {
  Handshake,
  Factory,
  Share2,
  Truck,
  CheckCircle2,
  Copy,
  Printer,
  Search,
  Phone,
} from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { formatPrice } from "@/lib/i18n";

interface AffiliateRecord {
  id: number;
  full_name: string;
  phone: string;
  referral_code: string;
  commission_percent: number;
  clicks_count: number;
  orders_count: number;
  total_sales: string;
  total_commission: string;
  paid_commission: string;
  status: string;
}

export default function AffiliatePage() {
  const { company, showToast } = useStore();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [partnerType, setPartnerType] = useState("تامین‌کننده و تولیدکننده کالا");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [affiliate, setAffiliate] = useState<AffiliateRecord | null>(null);

  // Existing affiliate dashboard lookup
  const [lookupInput, setLookupInput] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);

  const phoneCall = company?.phones?.[0] || "021-55678900";
  const origin = typeof window !== "undefined" ? window.location.origin : "http://193.242.208.208:8510";

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const r = await fetch("/api/affiliates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          bankCard: `${partnerType}${note ? ` | ${note.slice(0, 80)}` : ""}`,
        }),
      });
      const d = await r.json();
      if (!r.ok) {
        setErrorMsg(d.error || "خطا در ثبت درخواست همکاری");
      } else {
        setAffiliate(d.affiliate);
        showToast("درخواست همکاری ثبت و کد اختصاصی شما فعال شد!");
      }
    } catch {
      setErrorMsg("خطا در ارتباط با سرور");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupInput.trim()) return;
    setLookupLoading(true);
    setErrorMsg("");
    try {
      const param = /^09\d{9}$/.test(lookupInput.trim())
        ? `phone=${encodeURIComponent(lookupInput.trim())}`
        : `code=${encodeURIComponent(lookupInput.trim().toUpperCase())}`;
      const r = await fetch(`/api/affiliates?${param}`);
      const d = await r.json();
      if (!r.ok || !d.affiliate) {
        setErrorMsg("همکاری با این کد یا شماره موبایل یافت نشد");
      } else {
        setAffiliate(d.affiliate);
      }
    } finally {
      setLookupLoading(false);
    }
  };

  const refUrl = affiliate ? `${origin}/?ref=${affiliate.referral_code}` : "";

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-7 space-y-8">
      {/* Stitch _15 Saffron-Tint Hero Banner */}
      <section className="bg-saffron-tint border border-light-outline-variant rounded-2xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <span className="inline-flex items-center gap-1.5 bg-light-surface text-light-primary px-3.5 py-1 rounded-full text-xs font-bold w-fit border border-light-outline-variant">
            <Handshake className="w-4 h-4" />
            <span>پلتفرم همکاری در فروش و تامین کالا</span>
          </span>
          <h1 className="text-2xl lg:text-[36px] font-extrabold text-light-on-surface leading-snug lg:leading-[48px]">
            در فروش محصولات گسترش پلاستیک شریک شوید
          </h1>
          <p className="text-sm lg:text-[15px] text-light-on-surface-variant leading-7">
            اگر تولیدکننده ظروف و مواد اولیه قنادی هستید، یا فروشگاه و پیج تخصصی شیرینی‌پزی دارید، با شبکه توزیع سراسری ما فروش خود را چند برابر کنید.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#partner-form"
              className="bg-light-primary text-light-on-primary px-6 py-3 rounded-lg text-sm font-bold hover:opacity-90 transition"
            >
              ثبت درخواست همکاری
            </a>
            <a
              href={`tel:${phoneCall.replace(/[^0-9+]/g, "")}`}
              className="inline-flex items-center gap-1.5 bg-light-surface border border-light-outline-variant text-light-on-surface px-5 py-3 rounded-lg text-sm font-bold tabular-nums hover:bg-light-surface-low"
            >
              <Phone className="w-4 h-4 text-light-primary" />
              <span>تماس با واحد فروش: {phoneCall}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
            <span className="text-2xl font-extrabold text-light-primary tabular-nums">تا ۱۵٪</span>
            <span className="text-xs text-light-on-surface-variant">پورسانت همکاری در فروش</span>
          </div>
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
            <span className="text-2xl font-extrabold text-light-tertiary tabular-nums">۴۸ ساعت</span>
            <span className="text-xs text-light-on-surface-variant">تسویه منظم با تامین‌کنندگان</span>
          </div>
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
            <span className="text-2xl font-extrabold text-light-on-surface tabular-nums">۳۱ استان</span>
            <span className="text-xs text-light-on-surface-variant">پوشش ارسال و لجستیک</span>
          </div>
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
            <span className="text-2xl font-extrabold text-light-on-surface tabular-nums">۱۰,۰۰۰+</span>
            <span className="text-xs text-light-on-surface-variant">تنوع کالای قابل عرضه</span>
          </div>
        </div>
      </section>

      {/* Stitch _15 3 Partnership Models */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-light-on-surface">مدل‌های همکاری در فروش</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2.5">
            <div className="w-12 h-12 rounded-full bg-saffron-tint text-light-primary flex items-center justify-center">
              <Factory className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-light-on-surface">تامین‌کننده و تولیدکننده</h3>
            <p className="text-sm text-light-on-surface-variant leading-6">
              عرضه مستقیم ظروف پلاستیکی فودگرید، قالب‌ها و مواد اولیه کارخانه شما به هزاران قنادی و خریدار خانگی.
            </p>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2.5">
            <div className="w-12 h-12 rounded-full bg-teal-tint text-light-tertiary flex items-center justify-center">
              <Share2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-light-on-surface">بازاریابی و افیلیت (Affiliate)</h3>
            <p className="text-sm text-light-on-surface-variant leading-6">
              معرفی محصولات از طریق اینستاگرام، سایت یا کانال‌های آموزشی شیرینی‌پزی و دریافت پورسانت روی هر سفارش موفق.
            </p>
          </article>

          <article className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2.5">
            <div className="w-12 h-12 rounded-full bg-saffron-tint text-light-primary flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-extrabold text-light-on-surface">نمایندگی فروش استانی</h3>
            <p className="text-sm text-light-on-surface-variant leading-6">
              تامین سبد کامل محصولات با حاشیه سود همکاری ویژه برای بنکداران و فروشگاه‌های لوازم قنادی سراسر کشور.
            </p>
          </article>
        </div>
      </section>

      {/* Active Partner Live Dashboard (Shown after Registration or Lookup) */}
      {affiliate && (
        <section className="bg-light-surface border-2 border-light-primary rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-teal-tint text-on-freshness-teal px-3 py-1 rounded-full text-xs font-bold">
                پنل فعال همکار فروش
              </span>
              <span className="font-extrabold text-base text-light-on-surface">{affiliate.full_name}</span>
              <span className="font-mono text-xs bg-saffron-tint text-light-primary px-2.5 py-1 rounded-lg font-extrabold">
                کد معرف: {affiliate.referral_code}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-light-surface-low rounded-xl p-3 border border-light-outline-variant">
                <div className="text-light-on-surface-variant">درصد پورسانت</div>
                <div className="text-lg font-extrabold text-light-primary mt-0.5 tabular-nums">
                  {affiliate.commission_percent}٪
                </div>
              </div>
              <div className="bg-light-surface-low rounded-xl p-3 border border-light-outline-variant">
                <div className="text-light-on-surface-variant">سفارش‌های موفق</div>
                <div className="text-lg font-extrabold text-light-on-surface mt-0.5 tabular-nums">
                  {affiliate.orders_count}
                </div>
              </div>
              <div className="bg-light-surface-low rounded-xl p-3 border border-light-outline-variant">
                <div className="text-light-on-surface-variant">فروش ایجادشده</div>
                <div className="text-sm font-extrabold text-light-on-surface mt-1 tabular-nums">
                  {formatPrice(affiliate.total_sales)} ت
                </div>
              </div>
              <div className="bg-teal-tint/60 rounded-xl p-3 border border-freshness-teal/30">
                <div className="text-light-tertiary font-bold">پورسانت کسب‌شده</div>
                <div className="text-sm font-extrabold text-light-tertiary mt-1 tabular-nums">
                  {formatPrice(affiliate.total_commission)} ت
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 bg-light-surface-low border border-light-outline-variant rounded-xl p-2.5">
              <input
                readOnly
                dir="ltr"
                value={refUrl}
                className="flex-1 bg-transparent text-xs font-mono text-left outline-none px-2"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(refUrl);
                  showToast("لینک اختصاصی همکاری شما کپی شد!");
                }}
                className="inline-flex items-center gap-1 bg-light-primary text-white px-3.5 py-2 rounded-lg text-xs font-bold"
              >
                <Copy className="w-3.5 h-3.5" /> کپی لینک
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center gap-2 bg-light-surface-low border border-light-outline-variant rounded-xl p-4 text-center">
            <span className="text-xs font-bold text-light-on-surface">کیوآرکد اختصاصی معرف شما</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/qr?format=svg&url=${encodeURIComponent(refUrl)}`}
              alt="QR همکار"
              className="w-36 h-36 bg-white p-1.5 rounded-lg border border-light-outline-variant"
            />
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1 text-xs font-bold text-light-primary hover:underline"
            >
              <Printer className="w-3.5 h-3.5" /> چاپ کارت کیوآرکد همکاری
            </button>
          </div>
        </section>
      )}

      {/* Stitch _15 Partnership Registration Form */}
      <section
        id="partner-form"
        className="bg-light-surface-low border border-light-outline-variant rounded-2xl p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <h2 className="text-xl font-extrabold text-light-on-surface">ثبت درخواست همکاری در فروش</h2>
            <p className="text-sm text-light-on-surface-variant leading-6">
              مشخصات خود را ثبت کنید تا هم لینک و کیوآرکد همکاری شما فوراً فعال شود و هم کارشناسان توسعه فروش در کمتر از ۲۴ ساعت کاری با شما تماس بگیرند.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-light-on-surface">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-light-tertiary shrink-0" />
                <span>عکاسی و درج تخصصی کالا در فروشگاه</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-light-tertiary shrink-0" />
                <span>ارسال و بسته‌بندی توسط ناوگان لجستیک</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-light-tertiary shrink-0" />
                <span>پشتیبانی اختصاصی امور قراردادها و تسویه ۴۸ ساعته</span>
              </li>
            </ul>
          </div>

          {/* Quick Earnings Lookup */}
          <form onSubmit={handleLookup} className="bg-light-surface border border-light-outline-variant rounded-xl p-4 space-y-2">
            <label className="block text-xs font-bold text-light-on-surface">
              قبلاً ثبت‌نام کرده‌اید؟ استعلام پورسانت با کد معرف یا موبایل:
            </label>
            <div className="flex gap-2">
              <input
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="مثلاً CHEF1405 یا 0912..."
                className="flex-1 border border-light-outline-variant rounded-lg px-3 py-2 text-xs outline-none focus:border-light-primary"
              />
              <button
                disabled={lookupLoading}
                type="submit"
                className="inline-flex items-center gap-1 bg-light-surface-container hover:bg-light-primary hover:text-white px-3.5 py-2 rounded-lg text-xs font-bold transition"
              >
                <Search className="w-3.5 h-3.5" /> استعلام
              </button>
            </div>
          </form>
        </div>

        <form
          onSubmit={handleRegister}
          className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm"
        >
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-light-on-surface text-xs">نام و نام خانوادگی / نام برند *</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="مثلا: گروه تولیدی پارس"
              className="rounded-lg border border-light-outline-variant px-3.5 py-2.5 outline-none focus:border-light-primary"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-bold text-light-on-surface text-xs">شماره تماس *</label>
            <input
              required
              type="tel"
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09123456789"
              className="rounded-lg border border-light-outline-variant px-3.5 py-2.5 text-left font-mono outline-none focus:border-light-primary"
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="font-bold text-light-on-surface text-xs">نوع همکاری</label>
            <select
              value={partnerType}
              onChange={(e) => setPartnerType(e.target.value)}
              className="rounded-lg border border-light-outline-variant px-3.5 py-2.5 bg-white outline-none focus:border-light-primary"
            >
              <option>تامین‌کننده و تولیدکننده کالا</option>
              <option>همکار فروش و بازاریاب آنلاین</option>
              <option>نمایندگی پخش استانی</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="font-bold text-light-on-surface text-xs">توضیحات محصولات یا زمینه فعالیت</label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="حوزه فعالیت، لیست کالاها یا لینک صفحه خود را بنویسید..."
              className="rounded-lg border border-light-outline-variant px-3.5 py-2.5 outline-none focus:border-light-primary"
            />
          </div>

          {errorMsg && <div className="sm:col-span-2 text-xs text-red-600 font-bold">{errorMsg}</div>}

          <div className="sm:col-span-2">
            <button
              disabled={submitting}
              type="submit"
              className="w-full bg-light-primary text-light-on-primary py-3 rounded-lg font-bold text-sm hover:opacity-90 transition disabled:opacity-50"
            >
              {submitting ? "در حال ثبت..." : "ارسال درخواست همکاری و دریافت کد اختصاصی"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
