import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { normalizeIranPhone } from "@/lib/auth";
import { notifyAdminBots } from "@/lib/bots";

export async function GET(req: NextRequest) {
  const phone = normalizeIranPhone(req.nextUrl.searchParams.get("phone") || "");
  const code = (req.nextUrl.searchParams.get("code") || "").trim().toUpperCase();

  if (!phone && !code) {
    const s = await query(`SELECT value_json FROM site_settings WHERE key = 'affiliate_settings'`);
    return NextResponse.json({ settings: s.rows[0]?.value_json || {} });
  }

  const res = await query(
    `SELECT id, full_name, phone, ref_code, commission_percent, status, total_sales, total_commission, paid_commission, orders_count, created_at
     FROM affiliates
     WHERE ($1 != '' AND phone = $1) OR ($2 != '' AND UPPER(ref_code) = $2)
     LIMIT 1`,
    [phone, code]
  );

  if (res.rows.length === 0) {
    return NextResponse.json({ error: "اطلاعات همکاری در فروش یافت نشد" }, { status: 404 });
  }
  return NextResponse.json({ affiliate: res.rows[0] });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const phone = normalizeIranPhone(String(body.phone || ""));
    const iban = String(body.iban || "").trim();
    const customCode = String(body.refCode || "")
      .replace(/[^A-Za-z0-9]/g, "")
      .toUpperCase()
      .slice(0, 16);

    if (!fullName || !/^09\d{9}$/.test(phone)) {
      return NextResponse.json({ error: "نام کامل و شماره موبایل معتبر وارد کنید" }, { status: 400 });
    }

    const refCode = customCode || `GP${phone.slice(-5)}`;
    const existing = await query(`SELECT * FROM affiliates WHERE phone = $1`, [phone]);
    if (existing.rows.length > 0) {
      return NextResponse.json({ ok: true, affiliate: existing.rows[0], existing: true });
    }

    const res = await query(
      `INSERT INTO affiliates (full_name, phone, ref_code, commission_percent, iban, status)
       VALUES ($1, $2, $3, 5.0, $4, 'active')
       RETURNING *`,
      [fullName, phone, refCode, iban]
    );

    notifyAdminBots(
      "new_affiliate",
      `🤝 همکار جدید در سیستم همکاری در فروش ثبت‌نام کرد:\nنام: ${fullName}\nموبایل: ${phone}\nکد معرف: ${refCode}`
    ).catch(() => {});

    return NextResponse.json({ ok: true, affiliate: res.rows[0] });
  } catch (err) {
    console.error("Affiliate POST error:", err);
    return NextResponse.json({ error: "خطا در ثبت‌نام همکاری در فروش (کد ممکن است تکراری باشد)" }, { status: 400 });
  }
}
