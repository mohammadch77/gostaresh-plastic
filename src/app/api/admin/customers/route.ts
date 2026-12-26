import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { normalizeIranPhone, requireAdmin } from "@/lib/auth";
import { TIER_META } from "@/lib/i18n";

export async function GET() {
  const admin = await requireAdmin(["super_admin", "order_operator", "accountant"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });

  const [customers, staff] = await Promise.all([
    query(`
      SELECT u.id, u.phone, u.full_name, u.city, u.customer_tier, u.tier_discount_percent, u.created_at,
             COUNT(o.id)::int AS orders_count,
             COALESCE(SUM(o.total_amount),0)::bigint AS total_spent
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id OR o.customer_phone = u.phone
      WHERE u.role = 'customer'
      GROUP BY u.id
      ORDER BY total_spent DESC, u.id DESC LIMIT 100
    `),
    query(`
      SELECT id, phone, full_name, email, role, is_active, created_at
      FROM users WHERE role != 'customer' ORDER BY id ASC
    `),
  ]);

  return NextResponse.json({ customers: customers.rows, staff: staff.rows });
}

// Update customer tier (رده‌بندی مشتریان)
export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "order_operator"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });

  const body = await req.json();
  const id = Number(body.id);
  const tier = String(body.customer_tier || "home");
  const discount =
    body.tier_discount_percent !== undefined
      ? Number(body.tier_discount_percent)
      : TIER_META[tier]?.discount ?? 0;

  await query(
    `UPDATE users SET customer_tier = $1, tier_discount_percent = $2, updated_at = NOW() WHERE id = $3`,
    [tier, discount, id]
  );
  return NextResponse.json({ ok: true });
}

// Add new RBAC Staff Admin (مدیران و کارمندان)
export async function POST(req: NextRequest) {
  const admin = await requireAdmin(["super_admin"]);
  if (!admin) return NextResponse.json({ error: "فقط مدیر کل می‌تواند کارمند تعریف کند" }, { status: 403 });

  const body = await req.json();
  const phone = normalizeIranPhone(String(body.phone || ""));
  const fullName = String(body.full_name || "").trim();
  const role = String(body.role || "warehouse");
  const password = String(body.password || "Staff@1405");

  if (!fullName || !/^09\d{9}$/.test(phone)) {
    return NextResponse.json({ error: "نام و موبایل معتبر وارد کنید" }, { status: 400 });
  }
  const hash = await bcrypt.hash(password, 10);
  const res = await query(
    `INSERT INTO users (phone, full_name, password_hash, role)
     VALUES ($1,$2,$3,$4)
     ON CONFLICT (phone) DO UPDATE SET full_name = EXCLUDED.full_name, role = EXCLUDED.role, password_hash = EXCLUDED.password_hash
     RETURNING id, phone, full_name, role`,
    [phone, fullName, hash, role]
  );
  return NextResponse.json({ ok: true, staff: res.rows[0] });
}
