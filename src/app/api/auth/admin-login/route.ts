import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { normalizeIranPhone, SESSION_COOKIE, signSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = normalizeIranPhone(String(body.phone || ""));
    const password = String(body.password || "");

    const res = await query<{
      id: number;
      phone: string;
      full_name: string;
      role: string;
      customer_tier: string;
      password_hash: string | null;
    }>(
      `SELECT id, phone, full_name, role, customer_tier, password_hash
       FROM users
       WHERE phone = $1 AND is_active = TRUE AND role IN ('super_admin','warehouse','order_operator','accountant')`,
      [phone]
    );

    const user = res.rows[0];
    if (!user || !user.password_hash) {
      return NextResponse.json({ error: "نام کاربری یا رمز عبور مدیریت اشتباه است" }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ error: "نام کاربری یا رمز عبور مدیریت اشتباه است" }, { status: 401 });
    }

    const token = signSession({
      uid: user.id,
      phone: user.phone,
      role: user.role,
      tier: user.customer_tier,
    });

    const resp = NextResponse.json({
      ok: true,
      user: { id: user.id, phone: user.phone, full_name: user.full_name, role: user.role },
    });
    resp.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 14 * 24 * 60 * 60,
    });
    return resp;
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json({ error: "خطا در ورود مدیریت" }, { status: 500 });
  }
}
