import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { buildAdminBotReply, notifyAdminBots } from "@/lib/bots";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "order_operator"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });

  const body = await req.json();
  const command = String(body.command || "/stats");
  const replyText = await buildAdminBotReply(command);
  const dispatch = await notifyAdminBots(`manual_${command.replace("/", "")}`, replyText);

  const logs = await query(`SELECT * FROM bot_logs ORDER BY created_at DESC LIMIT 15`);
  return NextResponse.json({ ok: true, replyText, dispatch, logs: logs.rows });
}
