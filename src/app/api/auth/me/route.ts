import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, SESSION_COOKIE } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "لطفاً وارد شوید" }, { status: 401 });
  const body = await req.json();
  const fullName = String(body.full_name || user.full_name).slice(0, 120);
  const city = String(body.city || user.city).slice(0, 80);
  const address = String(body.address || user.address).slice(0, 500);
  await query(
    `UPDATE users SET full_name=$1, city=$2, address=$3, updated_at=NOW() WHERE id=$4`,
    [fullName, city, address, user.id]
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const resp = NextResponse.json({ ok: true });
  resp.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return resp;
}
