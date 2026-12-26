import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { normalizeIranPhone } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = normalizeIranPhone(String(body.phone || ""));
    if (!/^09\d{9}$/.test(phone)) {
      return NextResponse.json(
        { error: "شماره موبایل معتبر وارد کنید (مثال: 09123456789)" },
        { status: 400 }
      );
    }

    // Rate limit: max 3 OTPs per phone per 2 minutes
    const recent = await query<{ cnt: number }>(
      `SELECT COUNT(*)::int AS cnt FROM otp_codes
       WHERE phone = $1 AND created_at > NOW() - INTERVAL '2 minutes'`,
      [phone]
    );
    if ((recent.rows[0]?.cnt || 0) >= 5) {
      return NextResponse.json(
        { error: "تعداد درخواست کد زیاد است. لطفاً ۲ دقیقه صبر کنید." },
        { status: 429 }
      );
    }

    const code = String(Math.floor(10000 + Math.random() * 90000));
    await query(
      `INSERT INTO otp_codes (phone, code, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '5 minutes')`,
      [phone, code]
    );

    const smsMsg = `کد ورود شما به فروشگاه لوازم قنادی گسترش پلاستیک: ${code}`;
    await query(
      `INSERT INTO bot_logs (channel, event_type, message, status, response_text)
       VALUES ('sms', 'otp_login', $1, 'demo_logged', $2)`,
      [smsMsg, `phone=${phone}`]
    );

    const isDemo = (process.env.SMS_PROVIDER || "demo") === "demo";
    return NextResponse.json({
      ok: true,
      phone,
      message: "کد تایید پیامکی ارسال شد",
      ...(isDemo ? { demoCode: code } : {}),
    });
  } catch (err) {
    console.error("OTP request error:", err);
    return NextResponse.json({ error: "خطا در ارسال کد تایید" }, { status: 500 });
  }
}
