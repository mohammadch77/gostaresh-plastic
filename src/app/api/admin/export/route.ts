import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "accountant", "warehouse"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });

  const type = req.nextUrl.searchParams.get("type") || "orders";
  let csv = "\uFEFF"; // UTF-8 BOM for Persian Excel compatibility

  if (type === "products") {
    const res = await query(`
      SELECT p.sku, p.title_fa, v.variant_sku, v.label_fa, v.price, v.wholesale_price, v.stock, p.expiry_date::text
      FROM product_variants v JOIN products p ON p.id = v.product_id ORDER BY p.id ASC
    `);
    csv += "SKU,عنوان کالا,کد تنوع,تنوع,قیمت تک,قیمت همکار,موجودی,تاریخ انقضا\n";
    for (const r of res.rows) {
      csv += `"${r.sku}","${r.title_fa}","${r.variant_sku}","${r.label_fa}",${r.price},${r.wholesale_price || ""},${r.stock},"${r.expiry_date || ""}"\n`;
    }
  } else {
    const res = await query(`
      SELECT order_number, customer_name, customer_phone, customer_tier, city, payment_method, delivery_method, status, total_amount, affiliate_code, affiliate_commission, created_at::text
      FROM orders ORDER BY created_at DESC
    `);
    csv += "شماره سفارش,نام مشتری,موبایل,رده مشتری,شهر,روش پرداخت,روش دریافت,وضعیت,مبلغ کل,کد معرف,پورسانت معرف,تاریخ\n";
    for (const r of res.rows) {
      csv += `"${r.order_number}","${r.customer_name}","${r.customer_phone}","${r.customer_tier}","${r.city}","${r.payment_method}","${r.delivery_method}","${r.status}",${r.total_amount},"${r.affiliate_code || ""}",${r.affiliate_commission},"${r.created_at}"\n`;
    }
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="gostaresh-${type}.csv"`,
    },
  });
}
