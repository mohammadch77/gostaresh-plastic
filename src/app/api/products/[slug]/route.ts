import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const prodRes = await query(
      `SELECT p.*, p.expiry_date::text AS expiry_date_str,
              c.slug AS category_slug, c.name_fa AS category_fa, c.name_tr AS category_tr, c.name_en AS category_en
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE p.slug = $1 AND p.is_active = TRUE`,
      [slug]
    );
    if (prodRes.rows.length === 0) {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
    }
    const product = prodRes.rows[0];

    const [variantsRes, reviewsRes, relatedRes] = await Promise.all([
      query(
        `SELECT * FROM product_variants WHERE product_id = $1 ORDER BY is_default DESC, price ASC`,
        [product.id]
      ),
      query(
        `SELECT id, author_name, rating, comment, is_question, admin_reply, created_at
         FROM reviews WHERE product_id = $1 AND is_approved = TRUE ORDER BY created_at DESC LIMIT 30`,
        [product.id]
      ),
      query(
        `SELECT p.id, p.slug, p.title_fa, p.title_tr, p.title_en, p.emoji_visual,
                v.id AS default_variant_id, v.label_fa AS default_variant_label, v.price, v.compare_at_price
         FROM products p
         JOIN LATERAL (
           SELECT * FROM product_variants WHERE product_id = p.id ORDER BY is_default DESC, id ASC LIMIT 1
         ) v ON TRUE
         WHERE p.id != $1 AND p.is_active = TRUE
         ORDER BY (p.category_id = $2) DESC, p.sales_count DESC LIMIT 4`,
        [product.id, product.category_id]
      ),
    ]);

    return NextResponse.json({
      product,
      variants: variantsRes.rows,
      reviews: reviewsRes.rows,
      complementary: relatedRes.rows,
    });
  } catch (err) {
    console.error("PDP GET error:", err);
    return NextResponse.json({ error: "خطا در بارگذاری جزئیات کالا" }, { status: 500 });
  }
}
