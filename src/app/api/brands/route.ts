import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const slug = (req.nextUrl.searchParams.get("slug") || "").trim();

    if (slug) {
      const brandRes = await query(`SELECT * FROM brands WHERE slug = $1 LIMIT 1`, [slug]);
      const brand = brandRes.rows[0];
      if (!brand) {
        return NextResponse.json({ error: "برند مورد نظر یافت نشد" }, { status: 404 });
      }

      // Match products by brand name (exact or partial Persian/English keyword)
      const firstWord = String(brand.name_fa || "").split(/[\s(]/)[0].trim();
      const prodRes = await query(
        `SELECT p.id, p.sku, p.slug, p.brand, p.title_fa, p.title_tr, p.title_en,
                p.emoji_visual, p.image_url, p.is_amazing, p.express_today, p.express_tabriz,
                p.sales_count, c.name_fa AS category_fa,
                v.id AS default_variant_id, v.label_fa AS default_variant_label,
                v.price, v.compare_at_price, v.wholesale_price, v.wholesale_min_qty, v.stock
         FROM products p
         LEFT JOIN categories c ON c.id = p.category_id
         JOIN LATERAL (
           SELECT * FROM product_variants WHERE product_id = p.id ORDER BY is_default DESC, id ASC LIMIT 1
         ) v ON TRUE
         WHERE p.is_active = TRUE
           AND (p.brand ILIKE $1 OR p.brand ILIKE $2 OR p.title_fa ILIKE $2)
         ORDER BY p.sales_count DESC, p.id DESC
         LIMIT 60`,
        [`%${brand.name_fa}%`, `%${firstWord}%`]
      );

      return NextResponse.json({ brand, products: prodRes.rows });
    }

    const res = await query(
      `SELECT * FROM brands ORDER BY sort_order ASC, id ASC LIMIT 50`
    );
    return NextResponse.json({ brands: res.rows });
  } catch (err) {
    console.error("Brands GET error:", err);
    return NextResponse.json({ brands: [] });
  }
}
