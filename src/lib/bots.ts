import { query } from "./db";

export interface BotConfig {
  telegram_enabled: boolean;
  telegram_bot_token: string;
  telegram_admin_chat_id: string;
  bale_enabled: boolean;
  bale_bot_token: string;
  bale_admin_chat_id: string;
  notify_on_order: boolean;
  notify_on_low_stock: boolean;
  notify_on_expiry: boolean;
}

export async function getBotConfig(): Promise<BotConfig> {
  const res = await query<{ value_json: BotConfig }>(
    `SELECT value_json FROM site_settings WHERE key = 'bot_config'`
  );
  const cfg = res.rows[0]?.value_json || ({} as BotConfig);
  return {
    telegram_enabled: cfg.telegram_enabled ?? true,
    telegram_bot_token: cfg.telegram_bot_token || process.env.TELEGRAM_BOT_TOKEN || "",
    telegram_admin_chat_id: cfg.telegram_admin_chat_id || process.env.TELEGRAM_ADMIN_CHAT_ID || "",
    bale_enabled: cfg.bale_enabled ?? true,
    bale_bot_token: cfg.bale_bot_token || process.env.BALE_BOT_TOKEN || "",
    bale_admin_chat_id: cfg.bale_admin_chat_id || process.env.BALE_ADMIN_CHAT_ID || "",
    notify_on_order: cfg.notify_on_order ?? true,
    notify_on_low_stock: cfg.notify_on_low_stock ?? true,
    notify_on_expiry: cfg.notify_on_expiry ?? true,
  };
}

async function sendToPlatform(
  channel: "telegram" | "bale",
  token: string,
  chatId: string,
  eventType: string,
  text: string
) {
  if (!token || !chatId) {
    await query(
      `INSERT INTO bot_logs (channel, event_type, message, status, response_text)
       VALUES ($1, $2, $3, 'demo_logged', 'توکن یا چت‌آیدی در تنظیمات پنل ادمین ثبت نشده — پیام در لاگ داخلی ذخیره شد')`,
      [channel, eventType, text]
    );
    return { ok: true, mode: "demo_logged" };
  }

  const baseUrl =
    channel === "telegram"
      ? `https://api.telegram.org/bot${token}/sendMessage`
      : `https://tapi.bale.ai/bot${token}/sendMessage`;

  try {
    const resp = await fetch(baseUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(8000),
    });
    const body = await resp.text();
    const status = resp.ok ? "sent" : "failed";
    await query(
      `INSERT INTO bot_logs (channel, event_type, message, status, response_text)
       VALUES ($1, $2, $3, $4, $5)`,
      [channel, eventType, text, status, body.slice(0, 400)]
    );
    return { ok: resp.ok, mode: status };
  } catch (err) {
    await query(
      `INSERT INTO bot_logs (channel, event_type, message, status, response_text)
       VALUES ($1, $2, $3, 'failed', $4)`,
      [channel, eventType, text, String(err).slice(0, 300)]
    );
    return { ok: false, mode: "failed" };
  }
}

export async function notifyAdminBots(eventType: string, text: string) {
  const cfg = await getBotConfig();
  const results: Record<string, unknown> = {};
  if (cfg.telegram_enabled) {
    results.telegram = await sendToPlatform(
      "telegram",
      cfg.telegram_bot_token,
      cfg.telegram_admin_chat_id,
      eventType,
      text
    );
  }
  if (cfg.bale_enabled) {
    results.bale = await sendToPlatform(
      "bale",
      cfg.bale_bot_token,
      cfg.bale_admin_chat_id,
      eventType,
      text
    );
  }
  return results;
}

export async function buildAdminBotReply(commandText: string): Promise<string> {
  const cmd = (commandText || "").trim().toLowerCase();

  if (cmd.startsWith("/orders") || cmd.includes("سفارش")) {
    const res = await query<{
      order_number: string;
      customer_name: string;
      total_amount: string;
      status: string;
    }>(
      `SELECT order_number, customer_name, total_amount, status FROM orders ORDER BY created_at DESC LIMIT 5`
    );
    const lines = res.rows.map(
      (r) => `• #${r.order_number} | ${r.customer_name} | ${Number(r.total_amount).toLocaleString("fa-IR")} ت (${r.status})`
    );
    return `🧾 آخرین سفارش‌های فروشگاه گسترش پلاستیک:\n\n${lines.join("\n") || "سفارشی ثبت نشده است."}`;
  }

  if (cmd.startsWith("/lowstock") || cmd.includes("موجودی") || cmd.includes("انبار")) {
    const res = await query<{ title_fa: string; label_fa: string; stock: number }>(
      `SELECT p.title_fa, v.label_fa, v.stock
       FROM product_variants v JOIN products p ON p.id = v.product_id
       WHERE v.stock <= p.low_stock_threshold
       ORDER BY v.stock ASC LIMIT 8`
    );
    const lines = res.rows.map((r) => `🚨 ${r.title_fa} (${r.label_fa}) — موجودی: ${r.stock}`);
    return `📦 هشدار کسری موجودی انبار:\n\n${lines.join("\n") || "✅ موجودی تمام کالاها کافی است."}`;
  }

  if (cmd.startsWith("/expiry") || cmd.includes("انقضا")) {
    const res = await query<{ title_fa: string; expiry_date: string }>(
      `SELECT title_fa, expiry_date::text FROM products
       WHERE expiry_date IS NOT NULL AND expiry_date <= CURRENT_DATE + INTERVAL '45 days'
       ORDER BY expiry_date ASC LIMIT 8`
    );
    const lines = res.rows.map((r) => `⏳ ${r.title_fa} — انقضا: ${r.expiry_date}`);
    return `⚠️ کالاهای نزدیک به تاریخ انقضا (۴۵ روز آینده):\n\n${lines.join("\n") || "✅ کالای نزدیک به انقضا ندارید."}`;
  }

  // Default /stats or /start
  const [sales, pending, productsCount] = await Promise.all([
    query<{ sum: string; cnt: string }>(
      `SELECT COALESCE(SUM(total_amount),0)::text AS sum, COUNT(*)::text AS cnt FROM orders WHERE status != 'cancelled'`
    ),
    query<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM orders WHERE status IN ('pending','preparing')`),
    query<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM products WHERE is_active = TRUE`),
  ]);

  return [
    "🧁 ربات مدیریت هوشمند فروشگاه «گسترش پلاستیک»",
    `💰 مجموع فروش ثبت‌شده: ${Number(sales.rows[0].sum).toLocaleString("fa-IR")} تومان (${sales.rows[0].cnt} سفارش)`,
    `⏳ سفارش‌های در صف آماده‌سازی: ${pending.rows[0].cnt}`,
    `📦 تعداد محصولات فعال: ${productsCount.rows[0].cnt}`,
    "",
    "دستورات سریع:",
    "/stats — گزارش فروش و آمار لحظه‌ای",
    "/orders — ۵ سفارش آخر",
    "/lowstock — هشدار کسری موجودی انبار",
    "/expiry — هشدار تاریخ انقضای مواد اولیه",
  ].join("\n");
}
