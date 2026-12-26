import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin(["super_admin", "accountant"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
  const res = await query(`SELECT * FROM affiliates ORDER BY total_sales DESC, id DESC`);
  return NextResponse.json({ affiliates: res.rows });
}

export async function PATCH(req: NextRequest) {
  const admin = await requireAdmin(["super_admin", "accountant"]);
  if (!admin) return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });

  const body = await req.json();
  const id = Number(body.id);

  if (body.payoutAmount) {
    await query(
      `UPDATE affiliates SET paid_commission = paid_commission + $1 WHERE id = $2`,
      [Number(body.payoutAmount), id]
    );
    return NextResponse.json({ ok: true });
  }

  await query(
    `UPDATE affiliates
     SET status = COALESCE(NULLIF($1,''), status),
         commission_percent = COALESCE($2, commission_percent)
     WHERE id = $3`,
    [body.status || "", body.commission_percent !== undefined ? Number(body.commission_percent) : null, id]
  );
  return NextResponse.json({ ok: true });
}
