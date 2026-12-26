"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, MapPin, Send, ArrowUp, ShieldCheck, Truck, Package, Sparkles } from "lucide-react";
import { useStore } from "./StoreProvider";
import { pickLang } from "@/lib/i18n";

export function DigikalaFooter() {
  const { lang, company, t } = useStore();
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const phones = company?.phones || ["021-55667788", "021-55667799", "09123456789"];
  const neshanUrl = company?.neshan_url || "https://nshn.ir/?lat=35.6762&lng=51.4188";
  const baleUrl = company?.bale_channel_url || "https://ble.ir/gostareshplastic";
  const aboutText = company
    ? pickLang(company as unknown as Record<string, unknown>, "about", lang)
    : "فروشگاه گسترش پلاستیک، مرجع تخصصی لوازم قنادی از آرد تا قالب و ظروف بسته‌بندی.";
  const addressText = company
    ? pickLang(company as unknown as Record<string, unknown>, "address", lang)
    : "تهران، بازار بزرگ لوازم قنادی و پلاستیک، پلاک ۴۲";

  return (
    <footer className="no-print bg-white border-t border-dk-border mt-10 pb-20 md:pb-8">
      <div className="max-w-[1336px] mx-auto px-4 pt-8">
        {/* Top Row: Brand + Back to Top */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-dk-borderLight">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-brand-primary text-white font-extrabold px-2.5 py-0.5 rounded-lg">GP</span>
              <span className="text-xl font-extrabold text-brand-primary">{t("brand")}</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-dk-body mt-2">
              <span className="font-bold">تلفن پشتیبانی و فروش:</span>
              {phones.map((ph) => (
                <a
                  key={ph}
                  href={`tel:${ph.replace(/[^0-9+]/g, "")}`}
                  className="inline-flex items-center gap-1 font-extrabold text-dk-high hover:text-brand-primary"
                  dir="ltr"
                >
                  <Phone className="w-3.5 h-3.5 text-brand-primary" />
                  {ph}
                </a>
              ))}
              <span className="text-dk-muted">| {company?.support_hours_fa || "شنبه تا پنجشنبه ۹ الی ۲۰"}</span>
            </div>
          </div>

          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-1.5 border border-dk-border rounded-lg px-4 py-2 text-xs font-bold text-dk-muted hover:text-dk-high"
          >
            <span>بازگشت به بالا</span>
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Digikala Trust Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-b border-dk-borderLight text-center text-xs">
          <div className="flex flex-col items-center gap-1.5">
            <Truck className="w-7 h-7 text-brand-primary" />
            <span className="font-extrabold text-dk-high">تحویل حضوری، پیک ۲ ساعته و باربری</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <ShieldCheck className="w-7 h-7 text-brand-fresh" />
            <span className="font-extrabold text-dk-high">تضمین تازگی و نمایش تاریخ انقضا</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Package className="w-7 h-7 text-brand-pro" />
            <span className="font-extrabold text-dk-high">ظرفیت ۱۰,۰۰۰+ کالا و فروش کارتنی</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <Sparkles className="w-7 h-7 text-brand-primary" />
            <span className="font-extrabold text-dk-high">سیستم همکاری در فروش پورسانتی</span>
          </div>
        </div>

        {/* Links + Location in Neshan & Bale + Website QR */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 py-7 border-b border-dk-borderLight text-xs">
          <div>
            <h4 className="font-extrabold text-sm text-dk-high mb-3">دسترسی سریع فروشگاه</h4>
            <ul className="space-y-2 text-dk-muted font-semibold">
              <li><Link href="/products" className="hover:text-brand-primary">کاتالوگ کامل محصولات</Link></li>
              <li><Link href="/products?amazing=1" className="hover:text-brand-primary">پیشنهادهای شگفت‌انگیز قنادی</Link></li>
              <li><Link href="/products?wholesale=1" className="hover:text-brand-primary">خرید عمده و باشگاه همکاران قناد</Link></li>
              <li><Link href="/affiliate" className="hover:text-brand-primary">ثبت‌نام همکاری در فروش (پورسانتی)</Link></li>
              <li><Link href="/admin" className="hover:text-brand-primary">ورود به پنل مدیریت و داشبورد</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-sm text-dk-high mb-3">خدمات مشتریان</h4>
            <ul className="space-y-2 text-dk-muted font-semibold">
              <li><Link href="/account" className="hover:text-brand-primary">پیگیری سفارش و خرید دوباره سریع</Link></li>
              <li><Link href="/cart" className="hover:text-brand-primary">سبد خرید و انتخاب روش پرداخت</Link></li>
              <li><Link href="/contact" className="hover:text-brand-primary">شماره‌های تماس و آدرس مغازه</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-extrabold text-sm text-dk-high mb-3">آدرس مغازه در «نشان» و «بله»</h4>
            <p className="text-dk-body leading-6 mb-3">{addressText}</p>
            <div className="flex flex-wrap gap-2">
              <a
                href={neshanUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#1D4ED8] text-white px-3 py-2 rounded-lg font-bold hover:opacity-90"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{t("openNeshan")}</span>
              </a>
              <a
                href={baleUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#0D9488] text-white px-3 py-2 rounded-lg font-bold hover:opacity-90"
              >
                <Send className="w-3.5 h-3.5" />
                <span>صفحه ما در بله</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end">
            <h4 className="font-extrabold text-sm text-dk-high mb-2">کیوآرکد ورود سریع به سایت</h4>
            <div className="border border-dk-border rounded-xl p-2 bg-white inline-block">
              <img
                src="/api/qr?format=svg"
                alt="QR Code Gostaresh Plastic"
                className="w-24 h-24"
              />
            </div>
            <span className="text-[11px] text-dk-muted mt-1">اسکن با دوربین گوشی برای خرید سریع</span>
          </div>
        </div>

        {/* Editable About Text & Copyright */}
        <div className="pt-5 text-xs text-dk-muted leading-6">
          <p className="mb-3">{aboutText}</p>
          <div className="text-center pt-3 border-t border-dk-borderLight text-[11px]">
            © ۱۴۰۵ کلیه حقوق برای فروشگاه آنلاین لوازم قنادی <strong>گسترش پلاستیک</strong> محفوظ است.
          </div>
        </div>
      </div>
    </footer>
  );
}
