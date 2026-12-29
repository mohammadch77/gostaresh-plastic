import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin(["super_admin", "warehouse", "order_operator", "accountant"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  const res = await query(`SELECT * FROM brands ORDER BY sort_order ASC, id ASC`);
  return NextResponse.json({ brands: res.rows });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "warehouse"]);
  if (!admin) return NextResponse.json({ error: "دسترسی مدیر یا انباردار لازم است" }, { status: 403 });

  const body = await req.json();
  const nameFa = String(body.name_fa || "").trim();
  const rawSlug = String(body.slug || "").trim();
  const slug =
    rawSlug ||
    `brand-${Date.now().toString(36)}`
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-");
  const logoUrl = String(body.logo_url || "").trim();
  const websiteUrl = String(body.website_url || "").trim();
  const descFa = String(body.description_fa || "").trim();

  if (!nameFa) {
    return NextResponse.json({ error: "نام برند الزامی است" }, { status: 400 });
  }

  const res = await query(
    `INSERT INTO brands (slug, name_fa, logo_url, website_url, description_fa)
     VALUES ($1,$2,$3,$4,$5)
     ON CONFLICT (slug) DO UPDATE
       SET name_fa = EXCLUDED.name_fa,
           logo_url = EXCLUDED.logo_url,
           website_url = EXCLUDED.website_url,
           description_fa = EXCLUDED.description_fa
     RETURNING *`,
    [slug, nameFa, logoUrl, websiteUrl, descFa]
  );
  return NextResponse.json({ ok: true, brand: res.rows[0] });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "warehouse"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });

  const body = await req.json();
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: "شناسه برند نامعتبر است" }, { status: 400 });

  const res = await query(
    `UPDATE brands
     SET name_fa = COALESCE(NULLIF($1,''), name_fa),
         logo_url = $2,
         website_url = $3,
         description_fa = $4
     WHERE id = $5
     RETURNING *`,
    [
      String(body.name_fa || "").trim(),
      String(body.logo_url || "").trim(),
      String(body.website_url || "").trim(),
      String(body.description_fa || "").trim(),
      id,
    ]
  );
  return NextResponse.json({ ok: true, brand: res.rows[0] });
}

export async function DELETE(req: NextRequest) {
  const admin = await requireAdmin(["super_admin"]);
  if (!admin) return NextResponse.json({ error: "فقط مدیر کل می‌تواند برند را حذف کند" }, { status: 403 });
  const id = Number(req.nextUrl.searchParams.get("id"));
  await query(`DELETE FROM brands WHERE id = $1`, [id]);
  return NextResponse.json({ ok: true });
}
