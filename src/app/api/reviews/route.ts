import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const productId = Number(body.productId);
    const authorName = String(body.authorName || "خریدار مهمان").trim().slice(0, 100);
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    const comment = String(body.comment || "").trim().slice(0, 1000);
    const isQuestion = Boolean(body.isQuestion);

    if (!productId || comment.length < 3) {
      return NextResponse.json({ error: "متن دیدگاه یا پرسش خود را وارد کنید" }, { status: 400 });
    }

    const res = await query(
      `INSERT INTO reviews (product_id, author_name, rating, comment, is_question, is_approved)
       VALUES ($1,$2,$3,$4,$5,true) RETURNING *`,
      [productId, authorName, rating, comment, isQuestion]
    );

    if (!isQuestion) {
      await query(
        `UPDATE products SET
          review_count = (SELECT COUNT(*) FROM reviews WHERE product_id = $1 AND is_approved = TRUE AND is_question = FALSE),
          rating_avg = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE product_id = $1 AND is_approved = TRUE AND is_question = FALSE), 4.8)
         WHERE id = $1`,
        [productId]
      );
    }

    return NextResponse.json({ ok: true, review: res.rows[0] });
  } catch (err) {
    console.error("Review POST error:", err);
    return NextResponse.json({ error: "خطا در ثبت دیدگاه" }, { status: 500 });
  }
}
