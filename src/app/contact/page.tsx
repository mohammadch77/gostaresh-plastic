"use client";

import React, { useState } from "react";
import { Phone, Clock, Mail, MapPin, Map, Send, CheckCircle2 } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { pickLang } from "@/lib/i18n";

export default function ContactPage() {
  const { lang, company, showToast } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [dept, setDept] = useState("پیگیری سفارش و ارسال");
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);

  const phones = company?.phones || ["021-55678900", "021-55667799", "09123456789"];
  const address = company
    ? pickLang(company as unknown as Record<string, unknown>, "address", lang)
    : "تهران، بازار بزرگ، خیابان ۱۵ خرداد، مجتمع تجاری گسترش، طبقه همکف، پلاک ۱۲۴";
  const neshanUrl = company?.neshan_url || "https://nshn.ir/?lat=35.6762&lng=51.4188";
  const baleUrl = company?.bale_channel_url || "https://ble.ir/gostareshplastic";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setMsg("");
    showToast("پیام شما با موفقیت به تیم پشتیبانی ارسال شد");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 space-y-8">
      {/* Stitch _17 Page Header */}
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl lg:text-[34px] font-extrabold text-light-on-surface">
          تماس با گسترش پلاستیک
        </h1>
        <p className="text-sm lg:text-[15px] text-light-on-surface-variant">
          برای پیگیری سفارش‌ها، مشاوره خرید و یا همکاری در فروش از راه‌های زیر با ما در ارتباط باشید.
        </p>
      </div>

      {/* Stitch _17 3 Contact Info Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2">
          <div className="w-10 h-10 rounded-full bg-saffron-tint text-light-primary flex items-center justify-center">
            <Phone className="w-5 h-5" />
          </div>
          <span className="text-base font-extrabold text-light-on-surface">تلفن پشتیبانی و فروش</span>
          <div className="flex flex-wrap gap-3">
            {phones.map((ph) => (
              <a
                key={ph}
                href={`tel:${ph.replace(/[^0-9+]/g, "")}`}
                dir="ltr"
                className="text-sm font-extrabold text-light-primary hover:underline tabular-nums"
              >
                {ph}
              </a>
            ))}
          </div>
          <span className="text-xs text-light-on-surface-variant">پاسخگویی سریع در روزهای کاری</span>
        </div>

        <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2">
          <div className="w-10 h-10 rounded-full bg-teal-tint text-light-tertiary flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <span className="text-base font-extrabold text-light-on-surface">ساعات کاری فروشگاه و انبار</span>
          <span className="text-xs font-bold text-light-on-surface tabular-nums">
            شنبه تا چهارشنبه: ۹:۰۰ تا ۱۸:۰۰
          </span>
          <span className="text-xs text-light-on-surface-variant tabular-nums">
            پنج‌شنبه‌ها: ۹:۰۰ تا ۱۴:۰۰
          </span>
        </div>

        <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2">
          <div className="w-10 h-10 rounded-full bg-saffron-tint text-light-primary flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <span className="text-base font-extrabold text-light-on-surface">ایمیل و ارتباط با واحدها</span>
          <span className="text-xs font-bold text-light-on-surface" dir="ltr">
            info@gostareshplastic.ir
          </span>
          <span className="text-xs text-light-on-surface-variant">پاسخگویی ایمیل‌ها در کمتر از ۲۴ ساعت</span>
        </div>
      </section>

      {/* Stitch _17 Contact Form + Address / Neshan & Bale Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm"
        >
          <div className="sm:col-span-2 pb-2.5 border-b border-light-outline-variant">
            <h2 className="text-lg font-extrabold text-light-on-surface">
              ارسال پیام مستقیم به تیم پشتیبانی
            </h2>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-light-on-surface">نام و نام خانوادگی</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="نام خود را وارد کنید"
              className="rounded-lg border border-light-outline-variant px-3.5 py-2.5 outline-none focus:border-light-primary"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-light-on-surface">شماره تماس</label>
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

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-xs font-bold text-light-on-surface">موضوع / دپارتمان مربوطه</label>
            <select
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              className="rounded-lg border border-light-outline-variant px-3.5 py-2.5 bg-white outline-none focus:border-light-primary"
            >
              <option>پیگیری سفارش و ارسال</option>
              <option>مشاوره خرید محصولات قنادی</option>
              <option>واحد همکاری در فروش و تامین</option>
              <option>پیشنهادات و انتقادات</option>
            </select>
          </div>

          <div className="sm:col-span-2 flex flex-col gap-1.5">
            <label className="text-xs font-bold text-light-on-surface">متن پیام</label>
            <textarea
              required
              rows={4}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="پیام خود را بنویسید..."
              className="rounded-lg border border-light-outline-variant px-3.5 py-2.5 outline-none focus:border-light-primary"
            />
          </div>

          {sent && (
            <div className="sm:col-span-2 flex items-center gap-2 bg-teal-tint text-on-freshness-teal rounded-lg p-3 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>پیام شما ثبت شد و همکاران ما در کوتاه‌ترین زمان با شما تماس می‌گیرند.</span>
            </div>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full bg-light-primary text-light-on-primary py-3 rounded-lg font-bold text-sm hover:opacity-90 transition"
            >
              {sent ? "ارسال پیام جدید" : "ارسال پیام"}
            </button>
          </div>
        </form>

        {/* Left: Store Address + Neshan & Bale + QR (Feature #14) */}
        <aside className="lg:col-span-5 bg-light-surface-low border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4">
          <h2 className="text-lg font-extrabold text-light-on-surface">نشانی فروشگاه مرکزی</h2>
          <div className="flex items-start gap-2">
            <MapPin className="w-5 h-5 text-light-primary shrink-0 mt-0.5" />
            <p className="text-sm text-light-on-surface leading-6">{address}</p>
          </div>

          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col items-center justify-center gap-2 text-center">
            <Map className="w-8 h-8 text-light-tertiary" />
            <span className="text-xs font-extrabold text-light-on-surface">
              دسترسی آسان از ایستگاه مترو ۱۵ خرداد
            </span>
            <span className="text-xs text-light-on-surface-variant">
              امکان تحویل حضوری سفارش‌های ثبت‌شده در سایت
            </span>

            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <a
                href={neshanUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 bg-teal-tint text-light-tertiary border border-freshness-teal/30 px-3.5 py-2 rounded-lg text-xs font-bold hover:opacity-90"
              >
                <MapPin className="w-4 h-4" />
                مسیریابی در نشان (Neshan)
              </a>
              <a
                href={baleUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 bg-saffron-tint text-light-primary border border-saffron-caramel/30 px-3.5 py-2 rounded-lg text-xs font-bold hover:opacity-90"
              >
                <Send className="w-4 h-4" />
                صفحه فروشگاه در بله
              </a>
            </div>
          </div>

          {/* Dual QR Codes for Neshan & Bale */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-light-surface border border-light-outline-variant rounded-xl p-3 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/qr?format=svg&url=${encodeURIComponent(neshanUrl)}`}
                alt="QR نشان"
                className="w-24 h-24 mx-auto"
              />
              <div className="text-[11px] font-bold text-light-on-surface mt-1">اسکن مسیر در نشان</div>
            </div>
            <div className="bg-light-surface border border-light-outline-variant rounded-xl p-3 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/qr?format=svg&url=${encodeURIComponent(baleUrl)}`}
                alt="QR بله"
                className="w-24 h-24 mx-auto"
              />
              <div className="text-[11px] font-bold text-light-on-surface mt-1">اسکن کانال در بله</div>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
