import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "duppati_admin_session";
const ADMIN_SECRET = process.env.ADMIN_SESSION_SECRET || "duppati-admin-local-secret";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@duppati.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Duppati@2026";

export function verifyAdminCredentials(email: string, password: string): boolean {
  const eMatch = email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
  const pMatch = password === ADMIN_PASSWORD;
  return eMatch && pMatch;
}

export function signAdminToken(): string {
  const payload = `admin:${ADMIN_EMAIL}`;
  const sig = crypto.createHmac("sha256", ADMIN_SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string): boolean {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = crypto.createHmac("sha256", ADMIN_SECRET).update(payload).digest("hex");
  if (sig.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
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
