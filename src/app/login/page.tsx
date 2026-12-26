"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/StoreProvider";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useStore();

  const [mode, setMode] = useState<"retail" | "b2b">("retail");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [digits, setDigits] = useState(["", "", "", "", ""]);
  const [demoCode, setDemoCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const r = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const d = await r.json();
      if (!r.ok) {
        setErr(d.error || "شماره موبایل معتبر وارد کنید");
      } else {
        setDemoCode(d.demoCode || "");
        if (d.demoCode && String(d.demoCode).length === 5) {
          setDigits(String(d.demoCode).split(""));
        }
        setStep("otp");
      }
    } catch {
      setErr("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const code = digits.join("");
      const r = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const d = await r.json();
      if (!r.ok) {
        setErr(d.error || "کد تایید نامعتبر است");
      } else {
        await refreshUser();
        showToast("ورود شما با موفقیت انجام شد");
        router.push(mode === "b2b" ? "/wholesale" : "/account");
      }
    } catch {
      setErr("خطا در بررسی کد");
    } finally {
      setLoading(false);
    }
  };

  const updateDigit = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 4) {
      const el = document.getElementById(`otp-box-${idx + 1}`);
      el?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-light-surface-low flex items-center justify-center px-4 py-10">
      <main className="w-full max-w-md bg-light-surface border border-light-outline-variant rounded-2xl p-6 sm:p-8 flex flex-col gap-5 shadow-xs">
        {/* Stitch _13 Brand Logo */}
        <Link href="/" className="flex flex-col items-center gap-2 text-center">
          <div className="w-12 h-12 rounded-xl bg-saffron-caramel text-on-saffron-caramel flex items-center justify-center font-extrabold text-xl">
            GP
          </div>
          <span className="font-extrabold text-xl text-light-on-surface">گسترش پلاستیک</span>
        </Link>

        {/* Stitch _13 Retail vs B2B Switch */}
        <div className="grid grid-cols-2 gap-1.5 bg-light-surface-low p-1 rounded-xl border border-light-outline-variant">
          <button
            type="button"
            onClick={() => setMode("retail")}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              mode === "retail"
                ? "bg-light-surface text-light-on-surface border border-light-outline-variant"
                : "text-light-on-surface-variant"
            }`}
          >
            خریدار عادی
          </button>
          <button
            type="button"
            onClick={() => setMode("b2b")}
            className={`py-2 rounded-lg text-xs font-bold transition ${
              mode === "b2b"
                ? "bg-violet-tint text-club-violet border border-club-violet"
                : "text-club-violet"
            }`}
          >
            قنادی / خرید عمده
          </button>
        </div>

        {step === "phone" ? (
          <form onSubmit={handleRequest} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-extrabold text-base text-light-on-surface">ورود | ثبت‌نام</h1>
              <p className="text-xs text-light-on-surface-variant leading-5">
                {mode === "b2b"
                  ? "شماره موبایل مدیر خرید یا قنادی را برای ورود به باشگاه قنادان وارد کنید."
                  : "سلام! لطفا شماره موبایل خود را وارد کنید تا کد تایید ارسال شود."}
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-phone" className="text-xs font-bold text-light-on-surface">
                شماره موبایل
              </label>
              <input
                id="auth-phone"
                type="tel"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09123456789"
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-sm text-left font-mono text-light-on-surface outline-none focus:border-light-primary"
              />
            </div>

            {err && <div className="text-xs text-red-600 font-bold">{err}</div>}

            <button
              disabled={loading}
              type="submit"
              className={`w-full py-3 rounded-lg text-sm font-bold text-white transition ${
                mode === "b2b" ? "bg-club-violet hover:opacity-95" : "bg-light-primary hover:opacity-95"
              }`}
            >
              {loading ? "در حال ارسال پیامک..." : "ورود و دریافت کد تایید"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="font-extrabold text-base text-light-on-surface">کد تایید ۵ رقمی را وارد کنید</h2>
              <p className="text-xs text-light-on-surface-variant tabular-nums">
                کد به شماره {phone} پیامک شد.
              </p>
            </div>

            {demoCode && (
              <div className="bg-saffron-tint border border-saffron-caramel/40 rounded-lg p-2.5 text-center text-xs">
                کد پیامکی نسخه دمو: <strong className="font-mono text-base text-light-primary">{demoCode}</strong>
              </div>
            )}

            <div className="grid grid-cols-5 gap-2" dir="ltr">
              {digits.map((d, idx) => (
                <input
                  key={idx}
                  id={`otp-box-${idx}`}
                  type="text"
                  maxLength={1}
                  value={d}
                  onChange={(e) => updateDigit(idx, e.target.value)}
                  className="w-full h-12 text-center rounded-lg border border-light-outline-variant font-extrabold text-lg tabular-nums outline-none focus:border-light-primary"
                />
              ))}
            </div>

            {err && <div className="text-xs text-red-600 font-bold">{err}</div>}

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => setStep("phone")}
                className="font-bold text-light-tertiary hover:underline"
              >
                ویرایش شماره موبایل
              </button>
              <span className="text-light-on-surface-variant tabular-nums">۰۱:۴۵ تا ارسال مجدد</span>
            </div>

            <button
              disabled={loading}
              type="submit"
              className="w-full bg-light-primary text-white py-3 rounded-lg text-sm font-bold hover:opacity-95"
            >
              {loading ? "در حال تایید..." : "تایید و ورود به فروشگاه"}
            </button>
          </form>
        )}

        <p className="text-[11px] text-light-on-surface-variant text-center">
          ورود شما به معنای پذیرش شرایط و قوانین حریم خصوصی گسترش پلاستیک است.
        </p>
      </main>
    </div>
  );
}
