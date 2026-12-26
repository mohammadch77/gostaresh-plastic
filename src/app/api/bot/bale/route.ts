import { NextRequest, NextResponse } from "next/server";
import { buildAdminBotReply, getBotConfig } from "@/lib/bots";

export async function POST(req: NextRequest) {
  try {
    const update = await req.json();
    const msg = update?.message;
    if (!msg?.chat?.id || !msg?.text) return NextResponse.json({ ok: true });

    const cfg = await getBotConfig();
    if (!cfg.bale_bot_token) return NextResponse.json({ ok: true });
    if (cfg.bale_admin_chat_id && String(msg.chat.id) !== String(cfg.bale_admin_chat_id)) {
      return NextResponse.json({ ok: true });
    }

    const reply = await buildAdminBotReply(msg.text);
    await fetch(`https://tapi.bale.ai/bot${cfg.bale_bot_token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: msg.chat.id, text: reply }),
    }).catch(() => {});

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
