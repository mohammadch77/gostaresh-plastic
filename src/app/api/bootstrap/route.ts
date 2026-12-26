import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const [settingsRes, catsRes, amazingRes, bestRes, user] = await Promise.all([
      query<{ key: string; value_json: unknown }>(`SELECT key, value_json FROM site_settings`),
      query(
        `SELECT id, parent_id, slug, name_fa, name_tr, name_en, icon, sort_order
         FROM categories WHERE is_active = TRUE ORDER BY COALESCE(parent_id,0), sort_order, id`
      ),
      query(
        `SELECT p.id, p.sku, p.slug, p.brand, p.title_fa, p.title_tr, p.title_en, p.emoji_visual,
                p.is_perishable, p.expiry_date::text, p.express_today, p.rating_avg, p.review_count,
                p.sales_count, p.is_amazing, p.amazing_ends_at,
                v.id AS default_variant_id, v.label_fa AS default_variant_label, v.price,
                v.compare_at_price, v.wholesale_price, v.wholesale_min_qty, v.stock
         FROM products p
         JOIN LATERAL (
           SELECT * FROM product_variants WHERE product_id = p.id ORDER BY is_default DESC, id ASC LIMIT 1
         ) v ON TRUE
         WHERE p.is_active = TRUE AND p.is_amazing = TRUE
         ORDER BY p.sales_count DESC LIMIT 8`
      ),
      query(
        `SELECT p.id, p.sku, p.slug, p.brand, p.title_fa, p.title_tr, p.title_en, p.emoji_visual,
                p.is_perishable, p.expiry_date::text, p.express_today, p.rating_avg, p.sales_count,
                v.id AS default_variant_id, v.label_fa AS default_variant_label, v.price,
                v.compare_at_price, v.wholesale_price, v.wholesale_min_qty, v.stock
         FROM products p
         JOIN LATERAL (
           SELECT * FROM product_variants WHERE product_id = p.id ORDER BY is_default DESC, id ASC LIMIT 1
         ) v ON TRUE
         WHERE p.is_active = TRUE
         ORDER BY p.sales_count DESC LIMIT 12`
      ),
      getCurrentUser().catch(() => null),
    ]);

    const settings: Record<string, unknown> = {};
    for (const row of settingsRes.rows) {
      if (row.key === "bot_config") continue; // never expose bot tokens publicly
      settings[row.key] = row.value_json;
    }

    return NextResponse.json({
      settings,
      categories: catsRes.rows,
      amazingProducts: amazingRes.rows,
      bestsellers: bestRes.rows,
      user,
    });
  } catch (err) {
    console.error("Bootstrap error:", err);
    return NextResponse.json({ error: "خطا در بارگذاری اطلاعات سایت" }, { status: 500 });
  }
}
