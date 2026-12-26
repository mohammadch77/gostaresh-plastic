import { NextRequest, NextResponse } from "next/server";
import { getPool, query } from "@/lib/db";
import { getCurrentUser, normalizeIranPhone } from "@/lib/auth";
import { notifyAdminBots } from "@/lib/bots";

const SHIPPING_FEES: Record<string, number> = {
  in_store_pickup: 0,
  city_express: 55000,
  post_pishtaz: 75000,
  tipax_freight: 120000,
};

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ orders: [] });

    const ordersRes = await query(
      `SELECT * FROM orders WHERE user_id = $1 OR customer_phone = $2 ORDER BY created_at DESC LIMIT 30`,
      [user.id, user.phone]
    );
    const ids = ordersRes.rows.map((o) => o.id);
    let itemsMap: Record<number, unknown[]> = {};
    if (ids.length > 0) {
      const itemsRes = await query(
        `SELECT * FROM order_items WHERE order_id = ANY($1::int[])`,
        [ids]
      );
      for (const it of itemsRes.rows) {
        if (!itemsMap[it.order_id]) itemsMap[it.order_id] = [];
        itemsMap[it.order_id].push(it);
      }
    }
    return NextResponse.json({
      orders: ordersRes.rows.map((o) => ({ ...o, items: itemsMap[o.id] || [] })),
    });
  } catch (err) {
    console.error("User orders GET error:", err);
    return NextResponse.json({ error: "خطا در دریافت سفارش‌ها" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const client = await getPool().connect();
  try {
    const body = await req.json();
    const user = await getCurrentUser();
    const customerName = String(body.customerName || user?.full_name || "").trim();
    const customerPhone = normalizeIranPhone(String(body.customerPhone || user?.phone || ""));
    const city = String(body.city || user?.city || "تهران").trim();
    const address = String(body.address || user?.address || "").trim();
    const postalCode = String(body.postalCode || "").trim();
    const paymentMethod = String(body.paymentMethod || "shaparak_online");
    const paymentReceiptRef = String(body.paymentReceiptRef || "").trim();
    const deliveryMethod = String(body.deliveryMethod || "city_express");
    const couponCode = String(body.couponCode || "").trim().toUpperCase();
    const affiliateCode = String(body.affiliateCode || "").trim().toUpperCase();
    const notes = String(body.notes || "").trim();
    const cartItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !/^09\d{9}$/.test(customerPhone)) {
      return NextResponse.json({ error: "نام و شماره موبایل معتبر الزامی است" }, { status: 400 });
    }
    if (deliveryMethod !== "in_store_pickup" && address.length < 5) {
      return NextResponse.json({ error: "لطفاً نشانی دقیق تحویل را وارد کنید" }, { status: 400 });
    }
    if (cartItems.length === 0) {
      return NextResponse.json({ error: "سبد خرید خالی است" }, { status: 400 });
    }

    await client.query("BEGIN");

    let subtotal = 0;
    const resolvedItems: Array<{
      productId: number;
      variantId: number;
      title: string;
      label: string;
      sku: string;
      qty: number;
      unitPrice: number;
      lineTotal: number;
    }> = [];

    for (const ci of cartItems) {
      const variantId = Number(ci.variantId);
      const qty = Math.max(1, Math.min(500, Number(ci.qty) || 1));
      const vRes = await client.query(
        `SELECT v.*, p.title_fa, p.low_stock_threshold
         FROM product_variants v
         JOIN products p ON p.id = v.product_id
         WHERE v.id = $1 FOR UPDATE`,
        [variantId]
      );
      if (vRes.rows.length === 0) continue;
      const v = vRes.rows[0];
      const useWholesale =
        v.wholesale_price && (qty >= v.wholesale_min_qty || user?.customer_tier === "wholesale");
      const unitPrice = Number(useWholesale ? v.wholesale_price : v.price);
      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;

      resolvedItems.push({
        productId: v.product_id,
        variantId: v.id,
        title: v.title_fa,
        label: v.label_fa,
        sku: v.variant_sku,
        qty,
        unitPrice,
        lineTotal,
      });

      const newStock = Math.max(0, Number(v.stock) - qty);
      await client.query(`UPDATE product_variants SET stock = $1 WHERE id = $2`, [newStock, v.id]);
      await client.query(`UPDATE products SET sales_count = sales_count + $1 WHERE id = $2`, [
        qty,
        v.product_id,
      ]);
    }

    if (resolvedItems.length === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "اقلام معتبر در سبد خرید یافت نشد" }, { status: 400 });
    }

    // Customer tier discount
    const tierDiscountPct = Number(user?.tier_discount_percent || 0);
    const tierDiscount = Math.round((subtotal * tierDiscountPct) / 100);

    // Coupon discount
    let couponDiscount = 0;
    let freeShipping = subtotal >= 2500000;
    let appliedCoupon = "";
    if (couponCode) {
      const cRes = await client.query(
        `SELECT * FROM coupons WHERE UPPER(code) = $1 AND is_active = TRUE AND used_count < usage_limit`,
        [couponCode]
      );
      const c = cRes.rows[0];
      if (c && subtotal >= Number(c.min_order_amount)) {
        appliedCoupon = c.code;
        if (c.discount_type === "percent") {
          couponDiscount = Math.round((subtotal * Number(c.discount_value)) / 100);
          if (c.max_discount_amount) couponDiscount = Math.min(couponDiscount, Number(c.max_discount_amount));
        } else if (c.discount_type === "fixed") {
          couponDiscount = Math.min(subtotal, Number(c.discount_value));
        } else if (c.discount_type === "free_shipping") {
          freeShipping = true;
        }
        await client.query(`UPDATE coupons SET used_count = used_count + 1 WHERE id = $1`, [c.id]);
      }
    }

    const baseShipping = SHIPPING_FEES[deliveryMethod] ?? 55000;
    const shippingCost = deliveryMethod === "in_store_pickup" || freeShipping ? 0 : baseShipping;
    const totalAmount = Math.max(0, subtotal - tierDiscount - couponDiscount + shippingCost);

    // Affiliate Commission Calculation
    let affiliateId: number | null = null;
    let affiliateCommission = 0;
    let validAffCode = "";
    if (affiliateCode) {
      const aRes = await client.query(
        `SELECT * FROM affiliates WHERE UPPER(ref_code) = $1 AND status = 'active'`,
        [affiliateCode]
      );
      if (aRes.rows.length > 0) {
        const aff = aRes.rows[0];
        affiliateId = aff.id;
        validAffCode = aff.ref_code;
        affiliateCommission = Math.round((totalAmount * Number(aff.commission_percent)) / 100);
        await client.query(
          `UPDATE affiliates
           SET total_sales = total_sales + $1,
               total_commission = total_commission + $2,
               orders_count = orders_count + 1
           WHERE id = $3`,
          [totalAmount, affiliateCommission, aff.id]
        );
      }
    }

    const orderNumber = `GP-${Math.floor(5000 + Math.random() * 94999)}`;
    const paymentStatus = paymentMethod === "shaparak_online" ? "paid" : "pending";

    const ordRes = await client.query(
      `INSERT INTO orders (
        order_number, user_id, customer_name, customer_phone, customer_tier, city, address, postal_code,
        payment_method, payment_status, payment_receipt_ref, delivery_method, status,
        subtotal, tier_discount, coupon_code, coupon_discount, shipping_cost, total_amount,
        affiliate_id, affiliate_code, affiliate_commission, notes
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'pending',$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
      RETURNING *`,
      [
        orderNumber,
        user?.id || null,
        customerName,
        customerPhone,
        user?.customer_tier || "home",
        city,
        deliveryMethod === "in_store_pickup" ? "تحویل حضوری از درب فروشگاه گسترش پلاستیک" : address,
        postalCode,
        paymentMethod,
        paymentStatus,
        paymentReceiptRef,
        deliveryMethod,
        subtotal,
        tierDiscount,
        appliedCoupon,
        couponDiscount,
        shippingCost,
        totalAmount,
        affiliateId,
        validAffCode,
        affiliateCommission,
        notes,
      ]
    );
    const order = ordRes.rows[0];

    for (const ri of resolvedItems) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, variant_id, product_title, variant_label, sku, qty, unit_price, line_total)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [order.id, ri.productId, ri.variantId, ri.title, ri.label, ri.sku, ri.qty, ri.unitPrice, ri.lineTotal]
      );
    }

    await client.query("COMMIT");

    // Async notify Telegram & Bale Admin Bots + SMS log
    const deliveryLabels: Record<string, string> = {
      in_store_pickup: "تحویل حضوری درب مغازه",
      city_express: "پیک فوری شهری",
      post_pishtaz: "پست پیشتاز",
      tipax_freight: "تیپاکس / باربری",
    };
    const paymentLabels: Record<string, string> = {
      shaparak_online: "پرداخت آنلاین بانکی",
      card_to_card: "کارت‌به‌کارت / فیش",
      cod_approved: "پرداخت در محل",
    };
    const botMsg = [
      `🛒 سفارش جدید در فروشگاه گسترش پلاستیک ثبت شد!`,
      `شماره سفارش: #${orderNumber}`,
      `مشتری: ${customerName} (${customerPhone})`,
      `مبلغ کل: ${totalAmount.toLocaleString("fa-IR")} تومان`,
      `پرداخت: ${paymentLabels[paymentMethod] || paymentMethod}`,
      `دریافت: ${deliveryLabels[deliveryMethod] || deliveryMethod} (${city})`,
      validAffCode ? `🤝 معرف همکاری در فروش: ${validAffCode} (پورسانت: ${affiliateCommission.toLocaleString("fa-IR")} ت)` : "",
    ]
      .filter(Boolean)
      .join("\n");

    notifyAdminBots("new_order", botMsg).catch(() => {});
    query(
      `INSERT INTO bot_logs (channel, event_type, message, status, response_text)
       VALUES ('sms', 'order_created', $1, 'demo_logged', $2)`,
      [`سفارش #${orderNumber} در گسترش پلاستیک ثبت شد. مبلغ: ${totalAmount.toLocaleString("fa-IR")} تومان`, `phone=${customerPhone}`]
    ).catch(() => {});

    return NextResponse.json({ ok: true, order, items: resolvedItems });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("Create order error:", err);
    return NextResponse.json({ error: "خطا در ثبت سفارش" }, { status: 500 });
  } finally {
    client.release();
  }
}
