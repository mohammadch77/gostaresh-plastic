import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);
    const user = await getCurrentUser();

    if (!code) {
      return NextResponse.json({ error: "کد تخفیف را وارد کنید" }, { status: 400 });
    }

    const res = await query<{
      id: number;
      code: string;
      title_fa: string;
      discount_type: string;
      discount_value: string;
      min_order_amount: string;
      max_discount_amount: string | null;
      allowed_tier: string | null;
      usage_limit: number;
      used_count: number;
      expires_at: string | null;
    }>(`SELECT * FROM coupons WHERE UPPER(code) = $1 AND is_active = TRUE`, [code]);

    const c = res.rows[0];
    if (!c) {
      return NextResponse.json({ error: "کد تخفیف معتبر نیست" }, { status: 404 });
    }
    if (c.expires_at && new Date(c.expires_at).getTime() < Date.now()) {
      return NextResponse.json({ error: "مهلت استفاده از این کد تخفیف به پایان رسیده است" }, { status: 400 });
    }
    if (c.used_count >= c.usage_limit) {
      return NextResponse.json({ error: "سقف استفاده از این کد تخفیف تکمیل شده است" }, { status: 400 });
    }
    if (subtotal < Number(c.min_order_amount)) {
      return NextResponse.json(
        { error: `حداقل مبلغ خرید برای این کد ${Number(c.min_order_amount).toLocaleString("fa-IR")} تومان است` },
        { status: 400 }
      );
    }
    if (c.allowed_tier && user?.customer_tier !== c.allowed_tier) {
      return NextResponse.json({ error: "این کد تخفیف مخصوص رده کاربری خاص (همکاران قناد) است" }, { status: 403 });
    }

    let discount = 0;
    let freeShipping = false;
    if (c.discount_type === "percent") {
      discount = Math.round((subtotal * Number(c.discount_value)) / 100);
      if (c.max_discount_amount) discount = Math.min(discount, Number(c.max_discount_amount));
    } else if (c.discount_type === "fixed") {
      discount = Math.min(subtotal, Number(c.discount_value));
    } else if (c.discount_type === "free_shipping") {
      freeShipping = true;
    }

    return NextResponse.json({
      ok: true,
      coupon: {
        code: c.code,
        title_fa: c.title_fa,
        discount_type: c.discount_type,
        discount,
        freeShipping,
      },
    });
  } catch (err) {
    console.error("Coupon validate error:", err);
    return NextResponse.json({ error: "خطا در بررسی کد تخفیف" }, { status: 500 });
  }
}
