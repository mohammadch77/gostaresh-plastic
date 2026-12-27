"use client";

import React from "react";
import Link from "next/link";
import { BadgeCheck, Zap, Wallet, Headphones } from "lucide-react";
import { useStore } from "@/components/StoreProvider";
import { pickLang } from "@/lib/i18n";
import { STITCH_IMAGES } from "@/lib/productImages";

export default function AboutPage() {
  const { lang, company } = useStore();
  const dynamicAbout = company
    ? pickLang(company as unknown as Record<string, unknown>, "about", lang)
    : "";

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8 space-y-10">
      {/* Stitch _16 Story Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 flex flex-col gap-4">
          <span className="bg-teal-tint text-on-freshness-teal px-3.5 py-1 rounded-full text-xs font-extrabold w-fit">
            از ۱۳۸۶ تا امروز
          </span>
          <h1 className="text-2xl lg:text-[36px] font-extrabold text-light-on-surface leading-snug lg:leading-[48px]">
            تامین‌کننده تخصصی لوازم قنادی و ظروف فودگرید ایران
          </h1>
          <p className="text-sm lg:text-[15px] text-light-on-surface-variant leading-7">
            گسترش پلاستیک فعالیت خود را از قلب بازار بزرگ تهران آغاز کرد و امروز با بیش از ۱۰,۰۰۰ قلم کالا، پل ارتباطی مستقیم میان تولیدکنندگان معتبر مواد اولیه قنادی، ظروف بسته‌بندی بهداشتی و قنادان سراسر کشور است.
          </p>
          {dynamicAbout && (
            <p className="text-xs lg:text-sm text-light-on-surface-variant leading-7 bg-light-surface-low border border-light-outline-variant rounded-xl p-4">
              {dynamicAbout}
            </p>
          )}
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/products"
              className="bg-light-primary text-light-on-primary px-6 py-2.5 rounded-lg text-sm font-bold hover:opacity-90"
            >
              مشاهده فروشگاه
            </Link>
            <Link
              href="/affiliate"
              className="bg-light-surface border border-light-outline-variant text-light-on-surface px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-light-surface-low"
            >
              همکاری در فروش و تامین
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 h-72 sm:h-80 lg:h-[360px] rounded-2xl overflow-hidden border border-light-outline-variant">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={STITCH_IMAGES.hero}
            alt="مجموعه محصولات قنادی و بسته‌بندی گسترش پلاستیک"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Stitch _16 Metrics Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-light-surface-low border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
          <span className="text-2xl lg:text-3xl font-extrabold text-light-primary tabular-nums">۱۸+ سال</span>
          <span className="text-xs text-light-on-surface-variant">سابقه تخصصی در بازار</span>
        </div>
        <div className="bg-light-surface-low border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
          <span className="text-2xl lg:text-3xl font-extrabold text-light-tertiary tabular-nums">۱۰,۰۰۰+</span>
          <span className="text-xs text-light-on-surface-variant">تنوع محصول فعال</span>
        </div>
        <div className="bg-light-surface-low border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
          <span className="text-2xl lg:text-3xl font-extrabold text-light-on-surface tabular-nums">۴,۵۰۰+</span>
          <span className="text-xs text-light-on-surface-variant">کارگاه و قنادی همکار</span>
        </div>
        <div className="bg-light-surface-low border border-light-outline-variant rounded-xl p-5 flex flex-col gap-1">
          <span className="text-2xl lg:text-3xl font-extrabold text-light-on-surface tabular-nums">۹۸٪</span>
          <span className="text-xs text-light-on-surface-variant">رضایت از ارسال به‌موقع</span>
        </div>
      </section>

      {/* Stitch _16 Core Values */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-light-on-surface">
          چرا قنادان گسترش پلاستیک را انتخاب می‌کنند؟
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2.5">
            <BadgeCheck className="w-7 h-7 text-light-tertiary" />
            <h3 className="text-base font-extrabold text-light-on-surface">تضمین کیفیت فودگرید</h3>
            <p className="text-xs text-light-on-surface-variant leading-6">
              تمامی ظروف بسته‌بندی و مواد اولیه دارای تاییدیه بهداشتی و تاریخ تولید تازه هستند.
            </p>
          </div>
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2.5">
            <Zap className="w-7 h-7 text-light-primary" />
            <h3 className="text-base font-extrabold text-light-on-surface">ارسال سریع و ایمن</h3>
            <p className="text-xs text-light-on-surface-variant leading-6">
              تحویل ۲ ساعته در تهران و ارسال روزانه با باربری مطمئن به تمام شهرهای ایران.
            </p>
          </div>
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2.5">
            <Wallet className="w-7 h-7 text-light-tertiary" />
            <h3 className="text-base font-extrabold text-light-on-surface">قیمت مستقیم بازار</h3>
            <p className="text-xs text-light-on-surface-variant leading-6">
              حذف واسطه‌ها برای ارائه بهترین قیمت هم در خرید تکی و هم در سفارش‌های عمده.
            </p>
          </div>
          <div className="bg-light-surface border border-light-outline-variant rounded-xl p-5 flex flex-col gap-2.5">
            <Headphones className="w-7 h-7 text-light-primary" />
            <h3 className="text-base font-extrabold text-light-on-surface">مشاوره تخصصی قنادی</h3>
            <p className="text-xs text-light-on-surface-variant leading-6">
              راهنمایی دقیق برای انتخاب قالب، شکلات و ظروف متناسب با نیاز کارگاه شما.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
