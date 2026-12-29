import { NextRequest, NextResponse } from "next/server";
import { getPool, query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "warehouse", "order_operator", "accountant"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });

  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  const limit = Math.min(200, Math.max(10, parseInt(req.nextUrl.searchParams.get("limit") || "50", 10)));
  const page = Math.max(1, parseInt(req.nextUrl.searchParams.get("page") || "1", 10));
  const offset = (page - 1) * limit;

  const params: unknown[] = [];
  let where = "1=1";
  if (q) {
    params.push(`%${q}%`);
    where = `(p.title_fa ILIKE $1 OR p.sku ILIKE $1 OR v.variant_sku ILIKE $1 OR p.brand ILIKE $1)`;
  }

  const [rows, totalRes] = await Promise.all([
    query(
      `SELECT v.id AS variant_id, v.product_id, v.variant_sku, v.label_fa, v.price, v.compare_at_price,
              v.wholesale_price, v.wholesale_min_qty, v.stock,
              p.sku, p.slug, p.title_fa, p.title_tr, p.title_en, p.brand, p.emoji_visual,
              p.is_amazing, p.express_tabriz, p.tabriz_express_note, p.expiry_date::text, p.description_fa,
              c.name_fa AS category_fa
       FROM product_variants v
       JOIN products p ON p.id = v.product_id
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE ${where}
       ORDER BY p.id DESC, v.id ASC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    ),
    query(`SELECT COUNT(*)::int AS c FROM product_variants v JOIN products p ON p.id = v.product_id WHERE ${where}`, params),
  ]);

  return NextResponse.json({ items: rows.rows, total: totalRes.rows[0]?.c || 0, page, limit });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "warehouse"]);
  if (!admin) return NextResponse.json({ error: "دسترسی انباردار یا مدیر لازم است" }, { status: 403 });

  const body = await req.json();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");

    if (body.moveToAmazingProductId) {
      await client.query(
        `UPDATE products SET is_amazing = TRUE, amazing_ends_at = NOW() + INTERVAL '48 hours' WHERE id = $1`,
        [Number(body.moveToAmazingProductId)]
      );
      if (body.discountPercent) {
        const pct = Math.min(60, Math.max(5, Number(body.discountPercent)));
        await client.query(
          `UPDATE product_variants
           SET compare_at_price = COALESCE(compare_at_price, price),
               price = ROUND(price * (100 - $1) / 100.0)
           WHERE product_id = $2`,
          [pct, Number(body.moveToAmazingProductId)]
        );
      }
      await client.query("COMMIT");
      return NextResponse.json({ ok: true });
    }

    const updates = Array.isArray(body.updates) ? body.updates : [];
    for (const u of updates) {
      await client.query(
        `UPDATE product_variants
         SET price = $1, wholesale_price = $2, stock = $3
         WHERE id = $4`,
        [
          Math.max(0, Number(u.price) || 0),
          u.wholesale_price ? Math.max(0, Number(u.wholesale_price)) : null,
          Math.max(0, Number(u.stock) || 0),
          Number(u.variant_id),
        ]
      );
      if (u.product_id) {
        if (typeof u.is_amazing === "boolean") {
          await client.query(
            `UPDATE products SET is_amazing = $1, amazing_ends_at = CASE WHEN $1 THEN NOW() + INTERVAL '48 hours' ELSE NULL END WHERE id = $2`,
            [u.is_amazing, Number(u.product_id)]
          );
        }
        if (typeof u.express_tabriz === "boolean") {
          await client.query(
            `UPDATE products SET express_tabriz = $1 WHERE id = $2`,
            [u.express_tabriz, Number(u.product_id)]
          );
        }
      }
    }

    await client.query("COMMIT");
    return NextResponse.json({ ok: true, updatedCount: updates.length });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Bulk update error:", err);
    return NextResponse.json({ error: "خطا در ذخیره گروهی تغییرات" }, { status: 500 });
  } finally {
    client.release();
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "warehouse"]);
  if (!admin) return NextResponse.json({ error: "دسترسی انباردار یا مدیر لازم است" }, { status: 403 });

  const body = await req.json();
  const titleFa = String(body.title_fa || "").trim();
  const titleTr = String(body.title_tr || "").trim();
  const titleEn = String(body.title_en || "").trim();
  const brand = String(body.brand || "گسترش پلاستیک").trim();
  const sku = String(body.sku || `GP-${Date.now().toString().slice(-6)}`).trim().toUpperCase();
  const slug = String(body.slug || `item-${sku.toLowerCase()}-${Date.now().toString().slice(-4)}`);
  const categoryId = Number(body.category_id) || null;
  const price = Math.max(0, Number(body.price) || 0);
  const wholesalePrice = body.wholesale_price ? Math.max(0, Number(body.wholesale_price)) : null;
  const stock = Math.max(0, Number(body.stock) || 10);
  const variantLabel = String(body.variant_label || "بسته استاندارد").trim();
  const descFa = String(body.description_fa || "").trim();
  const emoji = String(body.emoji_visual || "🧁").trim();
  const expiryDate = body.expiry_date ? String(body.expiry_date) : null;
  const expressTabriz = Boolean(body.express_tabriz);
  const tabrizNote = String(body.tabriz_express_note || "").trim();

  if (!titleFa || price <= 0) {
    return NextResponse.json({ error: "عنوان فارسی و قیمت معتبر الزامی است" }, { status: 400 });
  }

  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const pRes = await client.query(
      `INSERT INTO products (sku, slug, category_id, brand, title_fa, title_tr, title_en, description_fa, emoji_visual, is_perishable, expiry_date, express_tabriz, tabriz_express_note)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
      [sku, slug, categoryId, brand, titleFa, titleTr, titleEn, descFa, emoji, Boolean(expiryDate), expiryDate, expressTabriz, tabrizNote]
    );
    await client.query(
      `INSERT INTO product_variants (product_id, variant_sku, label_fa, price, wholesale_price, stock, is_default)
       VALUES ($1,$2,$3,$4,$5,$6,TRUE)`,
      [pRes.rows[0].id, `${sku}-V1`, variantLabel, price, wholesalePrice, stock]
    );
    await client.query("COMMIT");
    return NextResponse.json({ ok: true, product: pRes.rows[0] });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Create product error:", err);
    return NextResponse.json({ error: "خطا در ثبت محصول (کد کالا ممکن است تکراری باشد)" }, { status: 400 });
  } finally {
    client.release();
  }
}
