import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "duppati_admin_session";
const ADMIN_SECRET = process.env.ADMIN_SESSION_SECRET || "duppati-admin-local-secret";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@duppati.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Duppati@2026";
const TWELVE_HOURS_MS = 1000 * 60 * 60 * 12;

function safeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const eMatch = safeEqualStrings(email.trim().toLowerCase(), ADMIN_EMAIL.toLowerCase());
  const pMatch = safeEqualStrings(password, ADMIN_PASSWORD);
  return eMatch && pMatch;
}

export function signAdminToken(): string {
  const exp = Date.now() + TWELVE_HOURS_MS;
  const payload = `admin:${ADMIN_EMAIL}:${exp}`;
  const sig = crypto.createHmac("sha256", ADMIN_SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  const idx = token.lastIndexOf(".");
  if (idx === -1) return false;
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  if (!payload || !sig) return false;
  const expected = crypto.createHmac("sha256", ADMIN_SECRET).update(payload).digest("hex");
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  const parts = payload.split(":");
  const exp = Number(parts[parts.length - 1]);
  return Number.isFinite(exp) && Date.now() <= exp;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE)?.value;
    if (!token) return false;
    return verifyAdminToken(token);
  } catch {
    return false;
  }
}
