import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  const res = await query(`SELECT * FROM coupons ORDER BY id DESC`);
  return NextResponse.json({ coupons: res.rows });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "order_operator"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });

  const body = await req.json();
  const code = String(body.code || "").trim().toUpperCase();
  const titleFa = String(body.title_fa || "کد تخفیف ویژه").trim();
  const discountType = String(body.discount_type || "percent");
  const discountValue = Number(body.discount_value || 0);
  const minOrder = Number(body.min_order_amount || 0);
  const usageLimit = Number(body.usage_limit || 500);
  const allowedTier = body.allowed_tier ? String(body.allowed_tier) : null;

  if (!code) return NextResponse.json({ error: "کد تخفیف الزامی است" }, { status: 400 });

  const res = await query(
    `INSERT INTO coupons (code, title_fa, discount_type, discount_value, min_order_amount, allowed_tier, usage_limit, expires_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7, NOW() + INTERVAL '90 days')
     ON CONFLICT (code) DO UPDATE SET discount_value = EXCLUDED.discount_value, is_active = TRUE
     RETURNING *`,
    [code, titleFa, discountType, discountValue, minOrder, allowedTier, usageLimit]
  );
  return NextResponse.json({ ok: true, coupon: res.rows[0] });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin(["super_admin"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  const id = Number(req.nextUrl.searchParams.get("id"));
  await query(`DELETE FROM coupons WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true });
}
