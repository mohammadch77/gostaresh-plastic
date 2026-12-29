import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const q = (sp.get("q") || "").trim();
    const category = (sp.get("category") || "").trim();
    const brand = (sp.get("brand") || "").trim();
    const inStock = sp.get("inStock") === "1";
    const express = sp.get("express") === "1";
    const tabrizExpress = sp.get("tabrizExpress") === "1";
    const wholesale = sp.get("wholesale") === "1";
    const amazing = sp.get("amazing") === "1";
    const discounted = sp.get("discounted") === "1";
    const sort = sp.get("sort") || "bestseller";
    const page = Math.max(1, parseInt(sp.get("page") || "1", 10));
    const limit = Math.min(60, Math.max(1, parseInt(sp.get("limit") || "20", 10)));
    const offset = (page - 1) * limit;

    const where: string[] = ["p.is_active = TRUE"];
    const params: unknown[] = [];

    if (q) {
      params.push(`%${q}%`);
      const idx = params.length;
      where.push(
        `(p.title_fa ILIKE $${idx} OR p.title_tr ILIKE $${idx} OR p.title_en ILIKE $${idx} OR p.sku ILIKE $${idx} OR p.brand ILIKE $${idx})`
      );
    }

    if (category && category !== "all") {
      params.push(category);
      const idx = params.length;
      where.push(
        `p.category_id IN (SELECT id FROM categories WHERE slug = $${idx} OR parent_id = (SELECT id FROM categories WHERE slug = $${idx}))`
      );
    }

    if (brand) {
      params.push(`%${brand}%`);
      where.push(`p.brand ILIKE $${params.length}`);
    }

    if (inStock) where.push(`v.stock > 0`);
    if (express) where.push(`p.express_today = TRUE`);
    if (tabrizExpress) where.push(`p.express_tabriz = TRUE`);
    if (wholesale) where.push(`v.wholesale_price IS NOT NULL AND v.wholesale_price > 0`);
    if (amazing) where.push(`p.is_amazing = TRUE`);
    if (discounted) where.push(`(v.compare_at_price IS NOT NULL AND v.compare_at_price > v.price)`);

    let orderBy = "p.sales_count DESC, p.id DESC";
    if (sort === "newest") orderBy = "p.created_at DESC, p.id DESC";
    else if (sort === "cheapest" || sort === "price_asc") orderBy = "v.price ASC";
    else if (sort === "expensive" || sort === "price_desc") orderBy = "v.price DESC";
    else if (sort === "discount")
      orderBy = "COALESCE((v.compare_at_price - v.price)::float / NULLIF(v.compare_at_price,0), 0) DESC";

    const whereSql = where.join(" AND ");

    const countRes = await query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
       FROM products p
       JOIN LATERAL (
         SELECT * FROM product_variants WHERE product_id = p.id ORDER BY is_default DESC, id ASC LIMIT 1
       ) v ON TRUE
       WHERE ${whereSql}`,
      params
    );

    const listParams = [...params, limit, offset];
    const itemsRes = await query(
      `SELECT p.id, p.sku, p.slug, p.brand, p.title_fa, p.title_tr, p.title_en, p.subtitle_en,
              p.emoji_visual, p.image_url, p.is_perishable, p.expiry_date::text, p.low_stock_threshold,
              p.is_amazing, p.amazing_ends_at, p.express_today, p.express_tabriz, p.tabriz_express_note,
              p.rating_avg, p.review_count, p.sales_count,
              c.slug AS category_slug, c.name_fa AS category_fa, c.name_tr AS category_tr, c.name_en AS category_en,
              v.id AS default_variant_id, v.variant_sku, v.label_fa AS default_variant_label,
              v.price, v.compare_at_price, v.wholesale_price, v.wholesale_min_qty, v.stock
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       JOIN LATERAL (
         SELECT * FROM product_variants WHERE product_id = p.id ORDER BY is_default DESC, id ASC LIMIT 1
       ) v ON TRUE
       WHERE ${whereSql}
       ORDER BY ${orderBy}
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      listParams
    );

    return NextResponse.json({
      items: itemsRes.rows,
      total: countRes.rows[0]?.total || 0,
      page,
      limit,
      totalPages: Math.ceil((countRes.rows[0]?.total || 0) / limit),
    });
  } catch (err) {
    console.error("Products GET error:", err);
    return NextResponse.json({ error: "خطا در دریافت لیست محصولات" }, { status: 500 });
  }
}
