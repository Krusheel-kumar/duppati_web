import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { cookies } from "next/headers";

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  createdAt: string;
}

export type PublicCustomer = Omit<CustomerRecord, "passwordHash">;

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "duppati_data")
  : path.join(process.cwd(), "data");
const CUSTOMERS_FILE = path.join(DATA_DIR, "customers.json");
const SESSION_COOKIE = "duppati_session";
const SESSION_SECRET = process.env.SESSION_SECRET || "duppati-local-dev-secret-key";

async function readCustomers(): Promise<CustomerRecord[]> {
  try {
    const raw = await fs.readFile(CUSTOMERS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as CustomerRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeCustomers(customers: CustomerRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CUSTOMERS_FILE, JSON.stringify(customers, null, 2), "utf-8");
}

function hashPassword(password: string, salt?: string): string {
  const s = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, s, 64).toString("hex");
  return `${s}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, originalHash] = stored.split(":");
  if (!salt || !originalHash) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(derived, "hex"), Buffer.from(originalHash, "hex"));
}

export function toPublicCustomer(c: CustomerRecord): PublicCustomer {
  const { passwordHash: _pw, ...pub } = c;
  return pub;
}

export function signSessionToken(customerId: string): string {
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(customerId)
    .digest("hex");
  return `${customerId}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const [customerId, sig] = token.split(".");
  if (!customerId || !sig) return null;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(customerId)
    .digest("hex");
  if (sig.length !== expected.length) return null;
  const valid = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  return valid ? customerId : null;
}

export async function getSessionCustomer(): Promise<PublicCustomer | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const customerId = verifySessionToken(token);
    if (!customerId) return null;
    const customers = await readCustomers();
    const found = customers.find((c) => c.id === customerId);
    return found ? toPublicCustomer(found) : null;
  } catch {
    return null;
  }
}

export async function registerCustomer(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<{ customer?: PublicCustomer; error?: string }> {
  const customers = await readCustomers();
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanPhone = input.phone.replace(/\D/g, "").slice(-10);

  if (cleanPhone.length !== 10) {
    return { error: "Please enter a valid 10-digit mobile number." };
  }
  if (input.password.length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const exists = customers.find(
    (c) => c.email.toLowerCase() === cleanEmail || c.phone === cleanPhone
  );
  if (exists) {
    return { error: "An account with this email or phone number already exists." };
  }

  const record: CustomerRecord = {
    id: `cust-${Date.now().toString(36)}`,
    name: input.name.trim(),
    email: cleanEmail,
    phone: cleanPhone,
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };

  await writeCustomers([record, ...customers]);
  return { customer: toPublicCustomer(record) };
}

export async function loginCustomer(input: {
  identifier: string; // email or 10-digit phone
  password: string;
}): Promise<{ customer?: PublicCustomer; error?: string }> {
  const customers = await readCustomers();
  const rawId = input.identifier.trim().toLowerCase();
  const digits = rawId.replace(/\D/g, "").slice(-10);

  const found = customers.find(
    (c) => c.email.toLowerCase() === rawId || (digits.length === 10 && c.phone === digits)
  );
  if (!found || !verifyPassword(input.password, found.passwordHash)) {
    return { error: "Invalid email/phone or password." };
  }

  return { customer: toPublicCustomer(found) };
}

export async function updateCustomerAddress(
  customerId: string,
  addr: { address: string; city: string; state: string; pincode: string }
): Promise<void> {
  const customers = await readCustomers();
  const idx = customers.findIndex((c) => c.id === customerId);
  if (idx === -1) return;
  customers[idx] = { ...customers[idx], ...addr };
  await writeCustomers(customers);
}

export { SESSION_COOKIE };
