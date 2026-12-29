import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const [settingsRes, catsRes, brandsRes, user] = await Promise.all([
      query<{ key: string; value_json: unknown }>(`SELECT key, value_json FROM site_settings`),
      query(
        `SELECT id, parent_id, slug, name_fa, name_tr, name_en, icon, sort_order
         FROM categories WHERE is_active = TRUE ORDER BY COALESCE(parent_id,0), sort_order, id`
      ),
      query(`SELECT * FROM brands ORDER BY sort_order ASC, id ASC LIMIT 30`).catch(() => ({ rows: [] })),
      getCurrentUser().catch(() => null),
    ]);

    const settings: Record<string, unknown> = {};
    for (const row of settingsRes.rows) {
      if (row.key === "bot_config") continue;
      settings[row.key] = row.value_json;
    }

    return NextResponse.json({
      settings,
      categories: catsRes.rows,
      brands: brandsRes.rows,
      user,
    });
  } catch (err) {
    console.error("Bootstrap error:", err);
    return NextResponse.json({ error: "خطا در بارگذاری اطلاعات سایت" }, { status: 500 });
  }
}
