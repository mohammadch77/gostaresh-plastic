import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { normalizeIranPhone, SESSION_COOKIE, signSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = normalizeIranPhone(String(body.phone || ""));
    const code = String(body.code || "")
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
      .trim();
    const fullName = String(body.fullName || "").trim();

    if (!/^09\d{9}$/.test(phone) || !/^\d{4,6}$/.test(code)) {
      return NextResponse.json({ error: "شماره موبایل یا کد تایید نامعتبر است" }, { status: 400 });
    }

    const otpRes = await query<{ id: number }>(
      `SELECT id FROM otp_codes
       WHERE phone = $1 AND code = $2 AND consumed = FALSE AND expires_at > NOW()
       ORDER BY created_at DESC LIMIT 1`,
      [phone, code]
    );
    if (otpRes.rows.length === 0) {
      return NextResponse.json({ error: "کد تایید اشتباه یا منقضی شده است" }, { status: 401 });
    }

    await query(`UPDATE otp_codes SET consumed = TRUE WHERE id = $1`, [otpRes.rows[0].id]);

    let userRes = await query<{
      id: number;
      phone: string;
      full_name: string;
      role: string;
      customer_tier: string;
      tier_discount_percent: string;
      city: string;
      address: string;
    }>(
      `SELECT id, phone, full_name, role, customer_tier, tier_discount_percent, city, address
       FROM users WHERE phone = $1`,
      [phone]
    );

    if (userRes.rows.length === 0) {
      userRes = await query(
        `INSERT INTO users (phone, full_name, role, customer_tier)
         VALUES ($1, $2, 'customer', 'home')
         RETURNING id, phone, full_name, role, customer_tier, tier_discount_percent, city, address`,
        [phone, fullName || "مشتری گرامی"]
      );
    } else if (fullName && !userRes.rows[0].full_name) {
      await query(`UPDATE users SET full_name = $1 WHERE id = $2`, [fullName, userRes.rows[0].id]);
      userRes.rows[0].full_name = fullName;
    }

    const user = userRes.rows[0];
    const token = signSession({
      uid: user.id,
      phone: user.phone,
      role: user.role,
      tier: user.customer_tier,
    });

    const resp = NextResponse.json({ ok: true, user });
    resp.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 14 * 24 * 60 * 60,
    });
    return resp;
  } catch (err) {
    console.error("OTP verify error:", err);
    return NextResponse.json({ error: "خطا در تایید ورود" }, { status: 500 });
  }
}
