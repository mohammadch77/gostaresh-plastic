import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { notifyAdminBots } from "@/lib/bots";

export async function GET() {
  const admin = await requireAdmin(["super_admin", "order_operator", "accountant", "warehouse"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });

  const ordersRes = await query(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 100`);
  const ids = ordersRes.rows.map((o) => o.id);
  const itemsMap: Record<number, unknown[]> = {};
  if (ids.length > 0) {
    const itRes = await query(`SELECT * FROM order_items WHERE order_id = ANY($1::int[])`, [ids]);
    for (const it of itRes.rows) {
      if (!itemsMap[it.order_id]) itemsMap[it.order_id] = [];
      itemsMap[it.order_id].push(it);
    }
  }
  return NextResponse.json({
    orders: ordersRes.rows.map((o) => ({ ...o, items: itemsMap[o.id] || [] })),
  });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "order_operator", "accountant"]);
  if (!admin) return NextResponse.json({ error: "دسترسی کافی نیست" }, { status: 403 });

  const body = await req.json();
  const id = Number(body.id);
  const status = String(body.status || "");
  const paymentStatus = String(body.payment_status || "");
  const trackingCode = String(body.tracking_code || "");

  const res = await query(
    `UPDATE orders
     SET status = COALESCE(NULLIF($1,''), status),
         payment_status = COALESCE(NULLIF($2,''), payment_status),
         tracking_code = COALESCE(NULLIF($3,''), tracking_code),
         updated_at = NOW()
     WHERE id = $4
     RETURNING *`,
    [status, paymentStatus, trackingCode, id]
  );

  if (res.rows.length === 0) {
    return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 });
  }
  const order = res.rows[0];

  const smsMsg = `وضعیت سفارش #${order.order_number} در گسترش پلاستیک به «${order.status}» تغییر یافت.${
    order.tracking_code ? ` کد رهگیری: ${order.tracking_code}` : ""
  }`;
  await query(
    `INSERT INTO bot_logs (channel, event_type, message, status, response_text)
     VALUES ('sms', 'order_status_changed', $1, 'demo_logged', $2)`,
    [smsMsg, `phone=${order.customer_phone}`]
  );
  notifyAdminBots("order_status_changed", `📦 بروزرسانی سفارش #${order.order_number}\nوضعیت: ${order.status}\nرهگیری: ${order.tracking_code || "-"}`).catch(() => {});

  return NextResponse.json({ ok: true, order });
}
