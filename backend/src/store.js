import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

const CATALOG_FILE = path.join(DATA_DIR, "catalog.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const CUSTOMERS_FILE = path.join(DATA_DIR, "customers.json");
const SEED_FILE = path.join(__dirname, "seedCatalog.json");

const CATEGORY_LABELS = {
  "bed-sheets": "Bed Sheets",
  "mal-dohars": "Mal Dohars",
  dohars: "Dohars",
  quilts: "Quilts",
  "kalamkari-toranals": "Kalamkari Toranals",
  "tissue-holders": "Tissue Holders",
  frames: "Frames",
  "block-print-books": "Block Print Books",
};

async function readJson(filePath, fallback = []) {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(filePath, data) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// ---------- Products ----------
async function ensureCatalog() {
  const existing = await readJson(CATALOG_FILE, null);
  if (existing && existing.length > 0) return existing;

  const seed = await readJson(SEED_FILE, []);
  const now = new Date().toISOString();
  const seeded = seed.map((p) => ({
    ...p,
    isActive: p.isActive ?? true,
    stockQty: p.stockQty ?? 18,
    createdAt: p.createdAt || now,
    updatedAt: p.updatedAt || now,
  }));
  await writeJson(CATALOG_FILE, seeded);
  return seeded;
}

export async function listProducts(includeInactive = false) {
  const all = await ensureCatalog();
  return includeInactive ? all : all.filter((p) => p.isActive);
}

export async function getProductById(id) {
  const all = await ensureCatalog();
  return all.find((p) => p.id === id) || null;
}

export async function createProduct(input) {
  const all = await ensureCatalog();
  const now = new Date().toISOString();
  const id = `prd-${Date.now().toString(36)}`;
  const price = Math.max(1, Math.round(Number(input.price) || 999));
  const originalPrice = Math.max(price, Math.round(Number(input.originalPrice) || price));
  const discountPercent =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  const categoryLabel = CATEGORY_LABELS[input.storeCategory] || "Bed Sheets";

  const created = {
    id,
    storeCategory: input.storeCategory,
    name: String(input.name).trim(),
    tagline: input.tagline?.trim() || "Handcrafted in Jaipur from pure organic cotton",
    department: "bed_sanctuary",
    departmentLabel: categoryLabel,
    subcategory: categoryLabel,
    category: input.storeCategory,
    categoryLabel,
    price,
    originalPrice,
    discountPercent,
    rating: 5.0,
    reviewsCount: 1,
    craft: input.craft?.trim() || "Jaipur Handblock",
    fabric: input.fabric?.trim() || "100% Organic Cotton",
    dimensions: input.sizes?.[0] || "Standard",
    inStock: input.inStock ?? true,
    isActive: input.isActive ?? true,
    stockQty: Number(input.stockQty ?? 15),
    badge: input.badge?.trim() || undefined,
    images:
      Array.isArray(input.images) && input.images.length > 0
        ? input.images
        : ["/assets/explore_collections/Mustard and teal cotton bedding-2.png"],
    colors:
      Array.isArray(input.colors) && input.colors.length > 0
        ? input.colors
        : [{ name: "Natural Ivory", hex: "#E7DAC6" }],
    sizes: Array.isArray(input.sizes) && input.sizes.length > 0 ? input.sizes : ["Standard"],
    description:
      input.description?.trim() ||
      "Handcrafted by Jaipur artisans using natural dyes and pure breathable cotton.",
    details:
      Array.isArray(input.details) && input.details.length > 0
        ? input.details
        : ["100% Pure Cotton", "Handcrafted in Jaipur", "Gentle wash in cold water"],
    createdAt: now,
    updatedAt: now,
  };

  await writeJson(CATALOG_FILE, [created, ...all]);
  return created;
}

export async function updateProduct(id, patch) {
  const all = await ensureCatalog();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const current = all[idx];
  const price =
    patch.price !== undefined ? Math.max(1, Math.round(Number(patch.price))) : current.price;
  const originalPrice =
    patch.originalPrice !== undefined
      ? Math.max(price, Math.round(Number(patch.originalPrice)))
      : Math.max(price, current.originalPrice);
  const discountPercent =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const updated = {
    ...current,
    ...patch,
    id: current.id,
    price,
    originalPrice,
    discountPercent,
    updatedAt: new Date().toISOString(),
  };

  all[idx] = updated;
  await writeJson(CATALOG_FILE, all);
  return updated;
}

export async function deleteProduct(id) {
  const all = await ensureCatalog();
  const filtered = all.filter((p) => p.id !== id);
  if (filtered.length === all.length) return false;
  await writeJson(CATALOG_FILE, filtered);
  return true;
}

// ---------- Customers ----------
function hashPassword(password, salt) {
  const s = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, s, 64).toString("hex");
  return `${s}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, originalHash] = stored.split(":");
  if (!salt || !originalHash) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(derived, "hex"), Buffer.from(originalHash, "hex"));
}

function toPublicCustomer(c) {
  const { passwordHash: _pw, ...pub } = c;
  return pub;
}

export async function registerCustomer({ name, email, phone, password }) {
  const customers = await readJson(CUSTOMERS_FILE, []);
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanPhone = String(phone).replace(/\D/g, "").slice(-10);

  if (cleanPhone.length !== 10) {
    return { error: "Please enter a valid 10-digit mobile number." };
  }
  if (String(password).length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const exists = customers.find(
    (c) => c.email.toLowerCase() === cleanEmail || c.phone === cleanPhone
  );
  if (exists) {
    return { error: "An account with this email or phone number already exists." };
  }

  const record = {
    id: `cust-${Date.now().toString(36)}`,
    name: String(name).trim(),
    email: cleanEmail,
    phone: cleanPhone,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  await writeJson(CUSTOMERS_FILE, [record, ...customers]);
  return { customer: toPublicCustomer(record) };
}

export async function loginCustomer({ identifier, password }) {
  const customers = await readJson(CUSTOMERS_FILE, []);
  const rawId = String(identifier).trim().toLowerCase();
  const digits = rawId.replace(/\D/g, "").slice(-10);

  const found = customers.find(
    (c) => c.email.toLowerCase() === rawId || (digits.length === 10 && c.phone === digits)
  );
  if (!found || !verifyPassword(password, found.passwordHash)) {
    return { error: "Invalid email/phone or password." };
  }
  return { customer: toPublicCustomer(found) };
}

export async function getCustomerById(id) {
  const customers = await readJson(CUSTOMERS_FILE, []);
  const found = customers.find((c) => c.id === id);
  return found ? toPublicCustomer(found) : null;
}

export async function updateCustomerAddress(customerId, addr) {
  const customers = await readJson(CUSTOMERS_FILE, []);
  const idx = customers.findIndex((c) => c.id === customerId);
  if (idx === -1) return;
  customers[idx] = { ...customers[idx], ...addr };
  await writeJson(CUSTOMERS_FILE, customers);
}

// ---------- Orders ----------
export async function listOrders() {
  const orders = await readJson(ORDERS_FILE, []);
  return orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createOrder(input) {
  const orders = await readJson(ORDERS_FILE, []);
  const catalog = await ensureCatalog();

  let computedSubtotal = 0;
  const verifiedItems = [];

  for (const item of input.items) {
    const match = catalog.find((p) => p.id === item.productId);
    const unitPrice = match ? match.price : Math.max(1, Number(item.unitPrice) || 0);
    const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
    computedSubtotal += unitPrice * qty;

    verifiedItems.push({
      productId: item.productId,
      name: match ? match.name : item.name,
      image: match ? match.images[0] : item.image,
      variant: item.variant || "Standard",
      quantity: qty,
      unitPrice,
    });

    if (match) {
      const nextStock = Math.max(0, (match.stockQty ?? 15) - qty);
      await updateProduct(match.id, { stockQty: nextStock, inStock: nextStock > 0 });
    }
  }

  const discount = Math.max(0, Math.round(Number(input.discount) || 0));
  const shippingFee =
    input.shippingFee !== undefined
      ? Math.max(0, Math.round(Number(input.shippingFee)))
      : computedSubtotal >= 1999
      ? 0
      : 99;
  const total = Math.max(0, computedSubtotal - discount + shippingFee);

  const now = new Date().toISOString();
  const orderNumber = 100101 + orders.length;
  const paymentMethod = String(input.paymentMethod || "UPI").toUpperCase();

  const order = {
    id: `DUP-${orderNumber}`,
    customerId: input.customerId,
    status: "NEW",
    paymentMethod,
    paymentStatus: paymentMethod === "COD" ? "COD_PENDING" : "PAID",
    subtotal: computedSubtotal,
    discount,
    shippingFee,
    total,
    couponCode: input.couponCode || null,
    customer: input.customer,
    items: verifiedItems,
    createdAt: now,
    updatedAt: now,
  };

  await writeJson(ORDERS_FILE, [order, ...orders]);
  return order;
}

export async function updateOrderStatus(id, patch) {
  const orders = await readJson(ORDERS_FILE, []);
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;

  const current = orders[idx];
  if (patch.status === "CANCELLED" && current.status !== "CANCELLED") {
    const catalog = await ensureCatalog();
    for (const item of current.items) {
      const match = catalog.find((p) => p.id === item.productId);
      if (match) {
        const restored = (match.stockQty ?? 0) + item.quantity;
        await updateProduct(match.id, { stockQty: restored, inStock: restored > 0 });
      }
    }
  }

  const awbCode =
    patch.awbCode ||
    (patch.status === "SHIPPED" && !current.awbCode
      ? `SR${Math.floor(100000000 + Math.random() * 900000000)}`
      : current.awbCode);

  const updated = {
    ...current,
    status: patch.status,
    awbCode,
    courierName:
      patch.courierName ||
      (patch.status === "SHIPPED"
        ? current.courierName || "Shiprocket Express"
        : current.courierName),
    notes: patch.notes ?? current.notes,
    updatedAt: new Date().toISOString(),
  };

  orders[idx] = updated;
  await writeJson(ORDERS_FILE, orders);
  return updated;
}
