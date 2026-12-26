import { NextRequest, NextResponse } from "next/server";
import { buildAdminBotReply, getBotConfig } from "@/lib/bots";

export async function POST(req: NextRequest) {
  try {
    const update = await req.json();
    const msg = update?.message;
    if (!msg?.chat?.id || !msg?.text) return NextResponse.json({ ok: true });

    const cfg = await getBotConfig();
    if (!cfg.telegram_bot_token) return NextResponse.json({ ok: true });
    if (cfg.telegram_admin_chat_id && String(msg.chat.id) !== String(cfg.telegram_admin_chat_id)) {
      return NextResponse.json({ ok: true });
    }

    const reply = await buildAdminBotReply(msg.text);
    await fetch(`https://api.telegram.org/bot${cfg.telegram_bot_token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: msg.chat.id, text: reply }),
    }).catch(() => {});

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
