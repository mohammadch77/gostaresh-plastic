import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "نیاز به ورود مدیریت دارید" }, { status: 401 });

  try {
    const [kpiRes, catShareRes, lowStockRes, expiryRes, affRes, recentOrdersRes, botLogsRes] =
      await Promise.all([
        query(`
          SELECT
            COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total_amount ELSE 0 END), 0)::bigint AS total_revenue,
            COALESCE(SUM(CASE WHEN created_at::date = CURRENT_DATE AND status != 'cancelled' THEN total_amount ELSE 0 END), 0)::bigint AS today_revenue,
            COUNT(*) FILTER (WHERE status IN ('pending','preparing'))::int AS pending_orders,
            COUNT(*) FILTER (WHERE status != 'cancelled')::int AS total_orders,
            COALESCE(AVG(total_amount) FILTER (WHERE status != 'cancelled'), 0)::bigint AS avg_order_value,
            (SELECT COUNT(*)::int FROM products WHERE is_active = TRUE) AS active_products,
            (SELECT COUNT(*)::int FROM product_variants) AS total_variants,
            (SELECT COUNT(*)::int FROM users WHERE role = 'customer') AS total_customers
          FROM orders
        `),
        query(`
          SELECT COALESCE(pc.name_fa, c.name_fa, 'سایر') AS category_name,
                 SUM(p.sales_count)::int AS total_units
          FROM products p
          LEFT JOIN categories c ON c.id = p.category_id
          LEFT JOIN categories pc ON pc.id = c.parent_id
          GROUP BY 1
          ORDER BY total_units DESC
        `),
        query(`
          SELECT p.id AS product_id, p.title_fa, v.id AS variant_id, v.variant_sku, v.label_fa, v.stock, p.low_stock_threshold
          FROM product_variants v
          JOIN products p ON p.id = v.product_id
          WHERE v.stock <= p.low_stock_threshold
          ORDER BY v.stock ASC LIMIT 12
        `),
        query(`
          SELECT id, sku, title_fa, expiry_date::text, is_amazing,
                 (expiry_date - CURRENT_DATE)::int AS days_left
          FROM products
          WHERE expiry_date IS NOT NULL AND expiry_date <= CURRENT_DATE + INTERVAL '60 days'
          ORDER BY expiry_date ASC LIMIT 12
        `),
        query(`
          SELECT COUNT(*)::int AS active_affiliates,
                 COALESCE(SUM(total_sales),0)::bigint AS affiliate_sales,
                 COALESCE(SUM(total_commission),0)::bigint AS affiliate_commissions
          FROM affiliates WHERE status = 'active'
        `),
        query(`SELECT * FROM orders ORDER BY created_at DESC LIMIT 8`),
        query(`SELECT * FROM bot_logs ORDER BY created_at DESC LIMIT 15`),
      ]);

    return NextResponse.json({
      admin,
      kpi: kpiRes.rows[0],
      categoryShare: catShareRes.rows,
      lowStockAlerts: lowStockRes.rows,
      expiryAlerts: expiryRes.rows,
      affiliateSummary: affRes.rows[0],
      recentOrders: recentOrdersRes.rows,
      botLogs: botLogsRes.rows,
    });
  } catch (err) {
    console.error("Admin dashboard error:", err);
    return NextResponse.json({ error: "خطا در بارگذاری داشبورد" }, { status: 500 });
  }
}
