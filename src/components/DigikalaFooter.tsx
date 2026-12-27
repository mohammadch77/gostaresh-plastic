"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, MapPin, Send, ArrowUp, Zap, ShieldCheck, Truck, Headphones } from "lucide-react";
import { useStore } from "./StoreProvider";
import { pickLang } from "@/lib/i18n";

export function DigikalaFooter() {
  const { lang, company, t } = useStore();
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/login")) return null;

  const phones = company?.phones || ["021-55678900", "021-55667799", "09123456789"];
  const neshanUrl = company?.neshan_url || "https://nshn.ir/?lat=35.6762&lng=51.4188";
  const baleUrl = company?.bale_channel_url || "https://ble.ir/gostareshplastic";
  const aboutText = company
    ? pickLang(company as unknown as Record<string, unknown>, "about", lang)
    : "فروشگاه گسترش پلاستیک، مرجع تخصصی لوازم قنادی از آرد تا قالب و ظروف بسته‌بندی.";
  const addressText = company
    ? pickLang(company as unknown as Record<string, unknown>, "address", lang)
    : "تهران، بازار بزرگ، مجتمع تجاری گسترش";

  return (
    <footer className="no-print bg-light-surface-low border-t border-light-outline-variant mt-8 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 pt-8">
        {/* Stitch Trust & Shipping Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-light-surface border border-light-outline-variant rounded-xl p-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-tint text-light-tertiary flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-light-on-surface">ارسال فوری ۲ ساعته</div>
              <div className="text-xs text-light-on-surface-variant">پیک اختصاصی تهران و کرج</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-tint text-light-tertiary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-light-on-surface">گواهی فودگرید و سلامت</div>
              <div className="text-xs text-light-on-surface-variant">ظروف بهداشتی و مواد تازه</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-saffron-tint text-light-primary flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-light-on-surface">تیپاکس و باربری سراسری</div>
              <div className="text-xs text-light-on-surface-variant">ارسال روزانه به ۳۱ استان</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-saffron-tint text-light-primary flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-light-on-surface">پشتیبانی و مشاوره تلفنی</div>
              <div className="text-xs text-light-on-surface-variant tabular-nums">{phones[0]} (همه‌روزه)</div>
            </div>
          </div>
        </div>

        {/* Brand + Phones + Back to Top */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-light-outline-variant">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-saffron-caramel text-on-saffron-caramel font-extrabold text-sm flex items-center justify-center">
                GP
              </span>
              <span className="text-lg font-extrabold text-light-on-surface">{t("brand")}</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-light-on-surface-variant mt-2.5">
              {phones.map((ph) => (
                <a
                  key={ph}
                  href={`tel:${ph.replace(/[^0-9+]/g, "")}`}
                  className="inline-flex items-center gap-1 hover:text-light-primary font-bold tabular-nums"
                  dir="ltr"
                >
                  <Phone className="w-3.5 h-3.5 text-light-primary" />
                  {ph}
                </a>
              ))}
              <span>• {company?.support_hours_fa || "شنبه تا پنجشنبه ساعت ۹ الی ۲۰"}</span>
            </div>
          </div>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 border border-light-outline-variant bg-light-surface rounded-lg px-4 py-2 text-xs font-bold text-light-on-surface-variant hover:text-light-on-surface"
          >
            <span>بازگشت به بالا</span>
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>

        {/* Links + Neshan & Bale + QR Code */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 py-6">
          <div className="md:col-span-5 space-y-2.5">
            <h3 className="font-bold text-sm text-light-on-surface">درباره فروشگاه آنلاین گسترش پلاستیک</h3>
            <p className="text-xs leading-6 text-light-on-surface-variant">{aboutText}</p>
            <div className="flex items-start gap-1.5 text-xs text-light-on-surface pt-1">
              <MapPin className="w-4 h-4 text-light-primary shrink-0 mt-0.5" />
              <span>{addressText}</span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs">
            <h3 className="font-bold text-sm text-light-on-surface">دسترسی سریع</h3>
            <ul className="space-y-2 text-light-on-surface-variant">
              <li><Link href="/products" className="hover:text-light-primary">فروشگاه و کاتالوگ ۱۰,۰۰۰+ کالا</Link></li>
              <li><Link href="/affiliate" className="hover:text-light-primary font-bold text-light-primary">همکاری در فروش و تامین کالا</Link></li>
              <li><Link href="/wholesale" className="hover:text-club-violet">باشگاه قنادان و خرید عمده (B2B)</Link></li>
              <li><Link href="/about" className="hover:text-light-primary">درباره گسترش پلاستیک</Link></li>
              <li><Link href="/contact" className="hover:text-light-primary">تماس با ما، مسیریاب نشان و کانال بله</Link></li>
              <li><Link href="/admin" className="hover:text-light-primary">ورود به پنل مدیریت و داشبورد BI</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 bg-light-surface border border-light-outline-variant rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-light-on-surface">آدرس مغازه در نشان و بله</div>
              <p className="text-[11px] text-light-on-surface-variant leading-5">
                مسیریابی مستقیم مغازه یا اسکن کیوآرکد رسمی فروشگاه گسترش پلاستیک:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={neshanUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 bg-teal-tint text-light-tertiary border border-freshness-teal/30 rounded-lg px-2.5 py-1.5 text-[11px] font-bold hover:opacity-90"
                >
                  <MapPin className="w-3.5 h-3.5" /> مسیریاب نشان
                </a>
                <a
                  href={baleUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 bg-saffron-tint text-light-primary border border-saffron-caramel/30 rounded-lg px-2.5 py-1.5 text-[11px] font-bold hover:opacity-90"
                >
                  <Send className="w-3.5 h-3.5" /> کانال بله
                </a>
              </div>
            </div>
            <div className="shrink-0 bg-white border border-light-outline-variant rounded-lg p-1.5 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/api/qr?format=svg" alt="QR Code گسترش پلاستیک" className="w-20 h-20" />
              <div className="text-[9px] text-light-on-surface-variant mt-0.5">اسکن کنید</div>
            </div>
          </div>
        </div>

        <div className="border-t border-light-outline-variant pt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-light-on-surface-variant">
          <span>© ۱۴۰۵ تمامی حقوق برای فروشگاه آنلاین گسترش پلاستیک محفوظ است.</span>
          <span>طراحی بر اساس دیزاین سیستم اختصاصی گسترش پلاستیک — نسخه زنده</span>
        </div>
      </div>
    </footer>
  );
}
