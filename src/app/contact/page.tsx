"use client";

import React from "react";
import { Phone, MapPin, Send, Clock, QrCode } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { pickLang } from "@/lib/i18n";

export default function ContactPage() {
  const { lang, company } = useStore();
  const phones = company?.phones || ["021-55667788", "021-55667799", "09123456789"];
  const neshanUrl = company?.neshan_url || "https://nshn.ir/?lat=35.6762&lng=51.4188";
  const baleUrl = company?.bale_channel_url || "https://ble.ir/gostareshplastic";
  const address = company
    ? pickLang(company as unknown as Record<string, unknown>, "address", lang)
    : "تهران، بازار بزرگ لوازم قنادی و پلاستیک، پلاک ۴۲ — فروشگاه گسترش پلاستیک";
  const about = company
    ? pickLang(company as unknown as Record<string, unknown>, "about", lang)
    : "";

  return (
    <div className="max-w-[1100px] mx-auto px-4 py-8 pb-24 space-y-6">
      <div className="border border-dk-border rounded-2xl p-6 bg-white">
        <h1 className="text-xl font-extrabold text-dk-high mb-2">
          شماره‌های تماس شرکت، آدرس مغازه و مسیریابی در «نشان» و «بله»
        </h1>
        <p className="text-xs text-dk-body leading-7">{about}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border border-dk-border rounded-2xl p-5 bg-white space-y-3">
          <div className="font-extrabold text-sm text-dk-high flex items-center gap-2">
            <Phone className="w-4 h-4 text-brand-primary" />
            شماره‌های تماس مستقیم فروش و شرکت
          </div>
          <div className="space-y-2">
            {phones.map((ph) => (
              <a
                key={ph}
                href={`tel:${ph.replace(/[^0-9+]/g, "")}`}
                dir="ltr"
                className="block border border-dk-borderLight bg-dk-page hover:border-brand-primary rounded-xl px-4 py-2.5 text-center font-extrabold text-sm text-dk-high"
              >
                📞 {ph}
              </a>
            ))}
          </div>
          <div className="text-xs text-dk-muted flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>{company?.support_hours_fa || "شنبه تا پنجشنبه ۹ الی ۲۰"}</span>
          </div>
        </div>

        <div className="border border-blue-200 rounded-2xl p-5 bg-blue-50/50 flex flex-col justify-between gap-4">
          <div>
            <div className="font-extrabold text-sm text-blue-900 flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4" />
              مسیریابی مستقیم تا درب مغازه در «نشان»
            </div>
            <p className="text-xs text-dk-body leading-6 mb-3">{address}</p>
            <div className="text-[11px] text-dk-muted" dir="ltr">
              GPS: {company?.neshan_lat || 35.6762}, {company?.neshan_lng || 51.4188}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={neshanUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 bg-blue-700 hover:bg-blue-800 text-white text-center font-extrabold py-2.5 rounded-xl text-xs"
            >
              🗺️ باز کردن در مسیریاب نشان
            </a>
            <img
              src={`/api/qr?url=${encodeURIComponent(neshanUrl)}&format=svg`}
              alt="Neshan Map QR"
              className="w-16 h-16 bg-white p-1 rounded-lg border"
            />
          </div>
        </div>

        <div className="border border-teal-200 rounded-2xl p-5 bg-brand-freshSoft flex flex-col justify-between gap-4">
          <div>
            <div className="font-extrabold text-sm text-teal-900 flex items-center gap-2 mb-2">
              <Send className="w-4 h-4" />
              فروشگاه گسترش پلاستیک در پیام‌رسان «بله»
            </div>
            <p className="text-xs text-dk-body leading-6">
              آدرس سایت، لوکیشن مغازه، قیمت روز مواد اولیه و تخفیف‌های هفتگی در کانال رسمی ما در پیام‌رسان بله منتشر می‌شود.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={baleUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 bg-brand-fresh text-white text-center font-extrabold py-2.5 rounded-xl text-xs"
            >
              💬 ورود به کانال رسمی بله
            </a>
            <img
              src={`/api/qr?url=${encodeURIComponent(baleUrl)}&format=svg`}
              alt="Bale QR"
              className="w-16 h-16 bg-white p-1 rounded-lg border"
            />
          </div>
        </div>
      </div>

      <div className="border border-dk-border rounded-2xl p-5 bg-dk-page flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <QrCode className="w-8 h-8 text-brand-primary" />
          <div className="text-xs">
            <div className="font-extrabold text-sm text-dk-high">کیوآرکد کارت ویزیت و تابلو فروشگاه</div>
            <div className="text-dk-muted">مشتریان حضوری با اسکن این کد مستقیم وارد سایت و لیست قیمت روز می‌شوند.</div>
          </div>
        </div>
        <img src="/api/qr?format=svg" alt="Site QR" className="w-24 h-24 bg-white p-1.5 rounded-xl border border-dk-border" />
      </div>
    </div>
  );
}
