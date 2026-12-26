import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin(["super_admin", "warehouse", "order_operator", "accountant"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  const res = await query<{ key: string; value_json: unknown }>(`SELECT key, value_json FROM site_settings`);
  const settings: Record<string, unknown> = {};
  for (const r of res.rows) settings[r.key] = r.value_json;
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const admin = await requireAdmin(["super_admin"]);
  if (!admin) return NextResponse.json({ error: "فقط مدیر کل می‌تواند تنظیمات را تغییر دهد" }, { status: 403 });

  const body = await req.json();
  const key = String(body.key || "").trim();
  if (!["company_info", "bot_config", "affiliate_settings"].includes(key)) {
    return NextResponse.json({ error: "کلید تنظیمات نامعتبر است" }, { status: 400 });
  }

  await query(
    `INSERT INTO site_settings (key, value_json, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_at = NOW()`,
    [key, JSON.stringify(body.value || {})]
  );
  return NextResponse.json({ ok: true });
}
