import crypto from "node:crypto";
import { cookies } from "next/headers";
import { query } from "./db";

export const SESSION_COOKIE = "gp_session";

function getSecret(): string {
  return process.env.SESSION_SECRET || "gostaresh_plastic_dev_secret_change_in_prod_2026";
}

export interface SessionPayload {
  uid: number;
  phone: string;
  role: string;
  tier: string;
  exp: number;
}

export function signSession(payload: Omit<SessionPayload, "exp">): string {
  const full: SessionPayload = {
    ...payload,
    exp: Date.now() + 14 * 24 * 60 * 60 * 1000,
  };
  const body = Buffer.from(JSON.stringify(full)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", getSecret()).update(body).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf-8")) as SessionPayload;
    if (parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token);
  if (!session) return null;
  const res = await query<{
    id: number;
    phone: string;
    full_name: string;
    email: string | null;
    role: string;
    customer_tier: string;
    tier_discount_percent: string;
    city: string;
    address: string;
  }>(
    `SELECT id, phone, full_name, email, role, customer_tier, tier_discount_percent, city, address
     FROM users WHERE id = $1 AND is_active = TRUE`,
    [session.uid]
  );
  return res.rows[0] || null;
}

export async function requireAdmin(allowedRoles?: string[]) {
  const user = await getCurrentUser();
  if (!user) return null;
  const adminRoles = allowedRoles || ["super_admin", "warehouse", "order_operator", "accountant"];
  if (!adminRoles.includes(user.role)) return null;
  return user;
}

export function normalizeIranPhone(raw: string): string {
  const digits = raw
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[^0-9]/g, "");
  if (digits.startsWith("98") && digits.length === 12) return "0" + digits.slice(2);
  if (digits.startsWith("9") && digits.length === 10) return "0" + digits;
  return digits;
}
