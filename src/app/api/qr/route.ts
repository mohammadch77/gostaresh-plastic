import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    if (sp.get("list") === "1") {
      const res = await query(`SELECT * FROM qr_codes ORDER BY id DESC LIMIT 100`);
      return NextResponse.json({ items: res.rows });
    }

    const url = sp.get("url") || process.env.NEXT_PUBLIC_SITE_URL || "http://193.242.208.208:8510";
    const format = sp.get("format") || "svg";

    if (format === "png") {
      const buf = await QRCode.toBuffer(url, {
        width: 360,
        margin: 2,
        color: { dark: "#3B1D0E", light: "#FFFFFF" },
      });
      return new NextResponse(new Uint8Array(buf), {
        headers: {
          "Content-Type": "image/png",
          "Cache-Control": "public, max-age=3600",
        },
      });
    }

    const svg = await QRCode.toString(url, {
      type: "svg",
      width: 280,
      margin: 2,
      color: { dark: "#3B1D0E", light: "#FFFFFF" },
    });
    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err) {
    console.error("QR GET error:", err);
    return NextResponse.json({ error: "خطا در تولید کیوآرکد" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "warehouse", "order_operator"]);
  if (!admin) return NextResponse.json({ error: "دسترسی مدیریت لازم است" }, { status: 403 });

  const body = await req.json();
  const title = String(body.title || "").trim();
  const targetUrl = String(body.target_url || "").trim();
  const entityType = String(body.entity_type || "custom").trim();
  const entitySlug = String(body.entity_slug || "").trim();

  if (!title || !targetUrl) {
    return NextResponse.json({ error: "عنوان و لینک مقصد الزامی است" }, { status: 400 });
  }

  const res = await query(
    `INSERT INTO qr_codes (title, target_url, entity_type, entity_slug)
     VALUES ($1,$2,$3,$4) RETURNING *`,
    [title, targetUrl, entityType, entitySlug]
  );
  return NextResponse.json({ ok: true, item: res.rows[0] });
}
