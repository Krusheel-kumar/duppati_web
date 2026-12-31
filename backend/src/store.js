import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { ensureDbReady, hasDatabase, pool } from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "..", "data");
export const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

const CATALOG_FILE = path.join(DATA_DIR, "catalog.json");
const CATEGORIES_FILE = path.join(DATA_DIR, "categories.json");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");
const CUSTOMERS_FILE = path.join(DATA_DIR, "customers.json");
const SEED_FILE = path.join(__dirname, "seedCatalog.json");

const DEFAULT_CATEGORIES = [
  { id: "bed-sheets", slug: "bed-sheets", name: "Bed Sheets", subtitle: "400 TC Organic Cotton", coverImage: "/assets/explore_collections/Mustard and teal cotton bedding-2.png", presetSizes: ["Single (60×90 in)", "Queen (90×108 in)", "King (108×108 in)", "Super King (108×120 in)", "Fitted King"], sortOrder: 1, isActive: true },
  { id: "mal-dohars", slug: "mal-dohars", name: "Mal Dohars", subtitle: "Triple-Layer Mulmul", coverImage: "/assets/explore_collections/Rolled quilted throws in sunlit room-2.png", presetSizes: ["Baby / Crib", "Single (60×90 in)", "Double (90×108 in)", "King (108×108 in)"], sortOrder: 2, isActive: true },
  { id: "dohars", slug: "dohars", name: "Dohars", subtitle: "Botanical Reversible", coverImage: "/assets/explore_collections/Rolled quilted blankets in warm light-2.png", presetSizes: ["Single (60×90 in)", "Double (90×108 in)", "King (108×108 in)"], sortOrder: 3, isActive: true },
  { id: "quilts", slug: "quilts", name: "Quilts", subtitle: "Hand-Tagai Quilted", coverImage: "/assets/explore_collections/Rolled floral quilts in sunlight-2.png", presetSizes: ["Single (60×90 in)", "Double (90×108 in)", "King (108×108 in)"], sortOrder: 4, isActive: true },
  { id: "kalamkari-toranals", slug: "kalamkari-toranals", name: "Kalamkari Toranals", subtitle: "Doorway Artistry", coverImage: "/assets/explore_collections/Embroidered festive tapestry on white wall-2.png", presetSizes: ["Standard (3.5 ft)", "Wide Door (4.5 ft)"], sortOrder: 5, isActive: true },
  { id: "tissue-holders", slug: "tissue-holders", name: "Tissue Holders", subtitle: "Block-Print Accents", coverImage: "/assets/explore_collections/Block-printed tissue box in sunlight-2.png", presetSizes: ["Standard Box"], sortOrder: 6, isActive: true },
  { id: "frames", slug: "frames", name: "Frames", subtitle: "Jaipur Textile Art", coverImage: "/assets/explore_collections/Three framed botanical block prints-2.png", presetSizes: ["12×16 in", "16×20 in"], sortOrder: 7, isActive: true },
  { id: "block-print-books", slug: "block-print-books", name: "Block Print Books", subtitle: "Artisan Journals", coverImage: "/assets/explore_collections/Block-printed fabric notebooks in sunlight-2.png", presetSizes: ["A5 Journal", "A4 Sketchbook"], sortOrder: 8, isActive: true },
];

const CATEGORY_LABELS = Object.fromEntries(DEFAULT_CATEGORIES.map((c) => [c.id, c.name]));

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

function mapProductRow(row) {
  return {
    id: row.id,
    storeCategory: row.store_category,
    name: row.name,
    tagline: row.tagline,
    department: row.department,
    departmentLabel: row.department_label,
    subcategory: row.subcategory,
    category: row.category,
    categoryLabel: row.category_label,
    price: Number(row.price),
    originalPrice: Number(row.original_price),
    discountPercent: Number(row.discount_percent),
    rating: Number(row.rating),
    reviewsCount: Number(row.reviews_count),
    craft: row.craft,
    fabric: row.fabric,
    dimensions: row.dimensions,
    inStock: row.in_stock,
    isActive: row.is_active,
    stockQty: Number(row.stock_qty),
    badge: row.badge || undefined,
    imagePosition: row.image_position || undefined,
    images: row.images || [],
    colors: row.colors || [],
    sizes: row.sizes || [],
    variants: row.variants || [],
    description: row.description,
    details: row.details || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCategoryRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle || "",
    coverImage: row.cover_image || "",
    presetSizes: row.preset_sizes || ["Standard"],
    sortOrder: Number(row.sort_order ?? 0),
    isActive: row.is_active ?? true,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeVariants(rawVariants) {
  if (!Array.isArray(rawVariants)) return [];
  return rawVariants
    .filter((v) => v && String(v.size || "").trim())
    .map((v) => {
      const price = Math.max(1, Math.round(Number(v.price) || 1));
      const originalPrice = Math.max(price, Math.round(Number(v.originalPrice || price)));
      const stockQty = Math.max(0, Math.round(Number(v.stockQty ?? 10)));
      return {
        size: String(v.size).trim(),
        price,
        originalPrice,
        stockQty,
        inStock: stockQty > 0,
      };
    });
}

// ---------- Categories ----------
async function ensureCategoriesJson() {
  const existing = await readJson(CATEGORIES_FILE, []);
  if (existing.length > 0) return existing;
  await writeJson(CATEGORIES_FILE, DEFAULT_CATEGORIES);
  return DEFAULT_CATEGORIES;
}

export async function listCategories(includeInactive = false) {
  if (hasDatabase) {
    await ensureDbReady();
    const q = includeInactive
      ? "SELECT * FROM categories ORDER BY sort_order ASC, created_at ASC"
      : "SELECT * FROM categories WHERE is_active = true ORDER BY sort_order ASC, created_at ASC";
    const { rows } = await pool.query(q);
    return rows.map(mapCategoryRow);
  }
  const all = await ensureCategoriesJson();
  const sorted = [...all].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  return includeInactive ? sorted : sorted.filter((c) => c.isActive !== false);
}

export async function createCategory(input) {
  const name = String(input.name || "").trim();
  const baseSlug = String(input.slug || name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const slug = baseSlug || `cat-${Date.now().toString(36)}`;
  const existing = await listCategories(true);
  if (existing.some((c) => c.slug === slug || c.id === slug)) {
    return { error: "A category with this slug already exists." };
  }

  const presetSizes = Array.isArray(input.presetSizes) && input.presetSizes.length > 0
    ? input.presetSizes.map((s) => String(s).trim()).filter(Boolean)
    : ["Standard"];

  const now = new Date().toISOString();
  const cat = {
    id: slug,
    slug,
    name,
    subtitle: String(input.subtitle || "").trim(),
    coverImage: String(input.coverImage || "").trim(),
    presetSizes,
    sortOrder: Number(input.sortOrder ?? existing.length + 1),
    isActive: input.isActive ?? true,
    createdAt: now,
    updatedAt: now,
  };

  if (hasDatabase) {
    await ensureDbReady();
    await pool.query(
      `INSERT INTO categories (id, slug, name, subtitle, cover_image, preset_sizes, sort_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8)`,
      [cat.id, cat.slug, cat.name, cat.subtitle, cat.coverImage, JSON.stringify(cat.presetSizes), cat.sortOrder, cat.isActive]
    );
    return { category: cat };
  }

  await writeJson(CATEGORIES_FILE, [...existing, cat]);
  return { category: cat };
}

export async function updateCategory(id, patch) {
  const all = await listCategories(true);
  const current = all.find((c) => c.id === id);
  if (!current) return null;

  const updated = {
    ...current,
    name: patch.name !== undefined ? String(patch.name).trim() : current.name,
    subtitle: patch.subtitle !== undefined ? String(patch.subtitle).trim() : current.subtitle,
    coverImage: patch.coverImage !== undefined ? String(patch.coverImage).trim() : current.coverImage,
    presetSizes: Array.isArray(patch.presetSizes)
      ? patch.presetSizes.map((s) => String(s).trim()).filter(Boolean)
      : current.presetSizes,
    sortOrder: patch.sortOrder !== undefined ? Number(patch.sortOrder) : current.sortOrder,
    isActive: patch.isActive !== undefined ? Boolean(patch.isActive) : current.isActive,
    updatedAt: new Date().toISOString(),
  };

  if (hasDatabase) {
    await ensureDbReady();
    await pool.query(
      `UPDATE categories SET name=$2, subtitle=$3, cover_image=$4, preset_sizes=$5::jsonb, sort_order=$6, is_active=$7, updated_at=NOW() WHERE id=$1`,
      [updated.id, updated.name, updated.subtitle, updated.coverImage, JSON.stringify(updated.presetSizes), updated.sortOrder, updated.isActive]
    );
    return updated;
  }

  const next = all.map((c) => (c.id === id ? updated : c));
  await writeJson(CATEGORIES_FILE, next);
  return updated;
}

export async function deleteCategory(id) {
  if (hasDatabase) {
    await ensureDbReady();
    const { rowCount } = await pool.query("DELETE FROM categories WHERE id = $1", [id]);
    return rowCount > 0;
  }
  const all = await ensureCategoriesJson();
  const filtered = all.filter((c) => c.id !== id);
  if (filtered.length === all.length) return false;
  await writeJson(CATEGORIES_FILE, filtered);
  return true;
}

function mapCustomerRow(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    address: row.address || "",
    city: row.city || "",
    state: row.state || "",
    pincode: row.pincode || "",
    createdAt: row.created_at,
  };
}

function mapOrderRow(row) {
  return {
    id: row.id,
    customerId: row.customer_id,
    status: row.status,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    razorpayOrderId: row.razorpay_order_id || undefined,
    razorpayPaymentId: row.razorpay_payment_id || undefined,
    subtotal: Number(row.subtotal),
    discount: Number(row.discount),
    shippingFee: Number(row.shipping_fee),
    total: Number(row.total),
    couponCode: row.coupon_code || null,
    customer: row.customer,
    items: row.items,
    awbCode: row.awb_code || undefined,
    courierName: row.courier_name || undefined,
    notes: row.notes || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// ---------- Products ----------
async function ensureCatalogJson() {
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
  if (hasDatabase) {
    await ensureDbReady();
    const sql = includeInactive
      ? "SELECT * FROM products ORDER BY created_at DESC"
      : "SELECT * FROM products WHERE is_active = true ORDER BY created_at DESC";
    const { rows } = await pool.query(sql);
    return rows.map(mapProductRow);
  }
  const all = await ensureCatalogJson();
  return includeInactive ? all : all.filter((p) => p.isActive);
}

export async function getProductById(id) {
  if (hasDatabase) {
    await ensureDbReady();
    const { rows } = await pool.query("SELECT * FROM products WHERE id = $1 LIMIT 1", [id]);
    return rows[0] ? mapProductRow(rows[0]) : null;
  }
  const all = await ensureCatalogJson();
  return all.find((p) => p.id === id) || null;
}

export async function createProduct(input) {
  const now = new Date().toISOString();
  const id = `prd-${Date.now().toString(36)}`;
  const categories = await listCategories(true);
  const catMatch = categories.find((c) => c.id === input.storeCategory || c.slug === input.storeCategory);
  const categoryLabel = catMatch?.name || CATEGORY_LABELS[input.storeCategory] || input.storeCategory;
  const variants = normalizeVariants(input.variants);

  const price =
    variants.length > 0
      ? Math.min(...variants.map((v) => v.price))
      : Math.max(1, Math.round(Number(input.price) || 999));
  const originalPrice =
    variants.length > 0
      ? Math.max(price, variants.find((v) => v.price === price)?.originalPrice || price)
      : Math.max(price, Math.round(Number(input.originalPrice) || price));
  const discountPercent =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const sizes =
    variants.length > 0
      ? variants.map((v) => v.size)
      : Array.isArray(input.sizes) && input.sizes.length > 0
      ? input.sizes
      : ["Standard"];
  const totalStock =
    variants.length > 0
      ? variants.reduce((sum, v) => sum + v.stockQty, 0)
      : Number(input.stockQty ?? 15);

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
    dimensions: sizes[0] || "Standard",
    inStock: variants.length > 0 ? totalStock > 0 : input.inStock ?? true,
    isActive: input.isActive ?? true,
    stockQty: totalStock,
    badge: input.badge?.trim() || undefined,
    images:
      Array.isArray(input.images) && input.images.length > 0
        ? input.images
        : ["/assets/explore_collections/Mustard and teal cotton bedding-2.png"],
    colors:
      Array.isArray(input.colors) && input.colors.length > 0
        ? input.colors
        : [{ name: "Natural Ivory", hex: "#E7DAC6" }],
    sizes,
    variants,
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

  if (hasDatabase) {
    await ensureDbReady();
    await pool.query(
      `INSERT INTO products (
        id, store_category, name, tagline, department, department_label,
        subcategory, category, category_label, price, original_price,
        discount_percent, rating, reviews_count, craft, fabric, dimensions,
        in_stock, is_active, stock_qty, badge, images, colors, sizes, variants, description, details
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,
        $18,$19,$20,$21,$22::jsonb,$23::jsonb,$24::jsonb,$25::jsonb,$26,$27::jsonb
      )`,
      [
        created.id,
        created.storeCategory,
        created.name,
        created.tagline,
        created.department,
        created.departmentLabel,
        created.subcategory,
        created.category,
        created.categoryLabel,
        created.price,
        created.originalPrice,
        created.discountPercent,
        created.rating,
        created.reviewsCount,
        created.craft,
        created.fabric,
        created.dimensions,
        created.inStock,
        created.isActive,
        created.stockQty,
        created.badge || null,
        JSON.stringify(created.images),
        JSON.stringify(created.colors),
        JSON.stringify(created.sizes),
        JSON.stringify(created.variants),
        created.description,
        JSON.stringify(created.details),
      ]
    );
    return created;
  }

  const all = await ensureCatalogJson();
  await writeJson(CATALOG_FILE, [created, ...all]);
  return created;
}

export async function updateProduct(id, patch) {
  const current = await getProductById(id);
  if (!current) return null;

  const nextVariants =
    patch.variants !== undefined ? normalizeVariants(patch.variants) : current.variants || [];

  const price =
    nextVariants.length > 0
      ? Math.min(...nextVariants.map((v) => v.price))
      : patch.price !== undefined
      ? Math.max(1, Math.round(Number(patch.price)))
      : current.price;
  const originalPrice =
    nextVariants.length > 0
      ? Math.max(price, nextVariants.find((v) => v.price === price)?.originalPrice || price)
      : patch.originalPrice !== undefined
      ? Math.max(price, Math.round(Number(patch.originalPrice)))
      : Math.max(price, current.originalPrice);
  const discountPercent =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const sizes =
    nextVariants.length > 0
      ? nextVariants.map((v) => v.size)
      : patch.sizes || current.sizes;
  const stockQty =
    nextVariants.length > 0
      ? nextVariants.reduce((sum, v) => sum + v.stockQty, 0)
      : patch.stockQty !== undefined
      ? Number(patch.stockQty)
      : current.stockQty;

  const updated = {
    ...current,
    ...patch,
    id: current.id,
    price,
    originalPrice,
    discountPercent,
    sizes,
    variants: nextVariants,
    stockQty,
    inStock: nextVariants.length > 0 ? stockQty > 0 : patch.inStock ?? current.inStock,
    updatedAt: new Date().toISOString(),
  };

  if (hasDatabase) {
    await ensureDbReady();
    await pool.query(
      `UPDATE products SET
        store_category = $2, name = $3, tagline = $4, craft = $5, fabric = $6,
        price = $7, original_price = $8, discount_percent = $9, in_stock = $10,
        is_active = $11, stock_qty = $12, badge = $13, images = $14::jsonb,
        colors = $15::jsonb, sizes = $16::jsonb, variants = $17::jsonb, description = $18, details = $19::jsonb,
        updated_at = NOW()
      WHERE id = $1`,
      [
        updated.id,
        updated.storeCategory,
        updated.name,
        updated.tagline,
        updated.craft,
        updated.fabric,
        updated.price,
        updated.originalPrice,
        updated.discountPercent,
        updated.inStock,
        updated.isActive,
        updated.stockQty,
        updated.badge || null,
        JSON.stringify(updated.images),
        JSON.stringify(updated.colors),
        JSON.stringify(updated.sizes),
        JSON.stringify(updated.variants),
        updated.description,
        JSON.stringify(updated.details),
      ]
    );
    return updated;
  }

  const all = await ensureCatalogJson();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  all[idx] = updated;
  await writeJson(CATALOG_FILE, all);
  return updated;
}

export async function deleteProduct(id) {
  if (hasDatabase) {
    await ensureDbReady();
    const { rowCount } = await pool.query("DELETE FROM products WHERE id = $1", [id]);
    return rowCount > 0;
  }
  const all = await ensureCatalogJson();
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
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanPhone = String(phone).replace(/\D/g, "").slice(-10);

  if (cleanPhone.length !== 10) {
    return { error: "Please enter a valid 10-digit mobile number." };
  }
  if (String(password).length < 6) {
    return { error: "Password must be at least 6 characters." };
  }

  const id = `cust-${Date.now().toString(36)}`;
  const passwordHash = hashPassword(password);

  if (hasDatabase) {
    await ensureDbReady();
    const dup = await pool.query(
      "SELECT id FROM customers WHERE email = $1 OR phone = $2 LIMIT 1",
      [cleanEmail, cleanPhone]
    );
    if (dup.rows.length > 0) {
      return { error: "An account with this email or phone number already exists." };
    }
    const { rows } = await pool.query(
      `INSERT INTO customers (id, name, email, phone, password_hash)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [id, String(name).trim(), cleanEmail, cleanPhone, passwordHash]
    );
    return { customer: mapCustomerRow(rows[0]) };
  }

  const customers = await readJson(CUSTOMERS_FILE, []);
  const exists = customers.find(
    (c) => c.email.toLowerCase() === cleanEmail || c.phone === cleanPhone
  );
  if (exists) {
    return { error: "An account with this email or phone number already exists." };
  }

  const record = {
    id,
    name: String(name).trim(),
    email: cleanEmail,
    phone: cleanPhone,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  await writeJson(CUSTOMERS_FILE, [record, ...customers]);
  return { customer: toPublicCustomer(record) };
}

export async function loginCustomer({ identifier, password }) {
  const rawId = String(identifier).trim().toLowerCase();
  const digits = rawId.replace(/\D/g, "").slice(-10);

  if (hasDatabase) {
    await ensureDbReady();
    const { rows } = await pool.query(
      "SELECT * FROM customers WHERE email = $1 OR phone = $2 LIMIT 1",
      [rawId, digits.length === 10 ? digits : ""]
    );
    const found = rows[0];
    if (!found || !verifyPassword(password, found.password_hash)) {
      return { error: "Invalid email/phone or password." };
    }
    return { customer: mapCustomerRow(found) };
  }

  const customers = await readJson(CUSTOMERS_FILE, []);
  const found = customers.find(
    (c) => c.email.toLowerCase() === rawId || (digits.length === 10 && c.phone === digits)
  );
  if (!found || !verifyPassword(password, found.passwordHash)) {
    return { error: "Invalid email/phone or password." };
  }
  return { customer: toPublicCustomer(found) };
}

export async function getCustomerById(id) {
  if (hasDatabase) {
    await ensureDbReady();
    const { rows } = await pool.query("SELECT * FROM customers WHERE id = $1 LIMIT 1", [id]);
    return rows[0] ? mapCustomerRow(rows[0]) : null;
  }
  const customers = await readJson(CUSTOMERS_FILE, []);
  const found = customers.find((c) => c.id === id);
  return found ? toPublicCustomer(found) : null;
}

export async function findCustomerByPhone(phone) {
  const cleanPhone = String(phone).replace(/\D/g, "").slice(-10);
  if (cleanPhone.length !== 10) return null;

  if (hasDatabase) {
    await ensureDbReady();
    const { rows } = await pool.query("SELECT * FROM customers WHERE phone = $1 LIMIT 1", [
      cleanPhone,
    ]);
    return rows[0] ? mapCustomerRow(rows[0]) : null;
  }
  const customers = await readJson(CUSTOMERS_FILE, []);
  const found = customers.find((c) => c.phone === cleanPhone);
  return found ? toPublicCustomer(found) : null;
}

export async function createOtpCustomer({ name, email, phone }) {
  const cleanPhone = String(phone).replace(/\D/g, "").slice(-10);
  if (cleanPhone.length !== 10) {
    return { error: "Please enter a valid 10-digit mobile number." };
  }

  const existing = await findCustomerByPhone(cleanPhone);
  if (existing) return { customer: existing, isNew: false };

  const cleanName = String(name || "").trim();
  if (cleanName.length < 2) {
    return { error: "Please enter your full name to create an account." };
  }

  const rawEmail = String(email || "").trim().toLowerCase();
  const cleanEmail = rawEmail || `${cleanPhone}@otp.duppati.in`;
  const id = `cust-${Date.now().toString(36)}`;
  const passwordHash = hashPassword(crypto.randomBytes(16).toString("hex"));

  if (hasDatabase) {
    await ensureDbReady();
    const emailDup = await pool.query("SELECT id FROM customers WHERE email = $1 LIMIT 1", [
      cleanEmail,
    ]);
    const finalEmail =
      emailDup.rows.length > 0 ? `${cleanPhone}.${Date.now().toString(36)}@otp.duppati.in` : cleanEmail;

    const { rows } = await pool.query(
      `INSERT INTO customers (id, name, email, phone, password_hash)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [id, cleanName, finalEmail, cleanPhone, passwordHash]
    );
    return { customer: mapCustomerRow(rows[0]), isNew: true };
  }

  const customers = await readJson(CUSTOMERS_FILE, []);
  const record = {
    id,
    name: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  await writeJson(CUSTOMERS_FILE, [record, ...customers]);
  return { customer: toPublicCustomer(record), isNew: true };
}

export async function updateCustomerAddress(customerId, addr) {
  if (hasDatabase) {
    await ensureDbReady();
    await pool.query(
      `UPDATE customers SET address = $2, city = $3, state = $4, pincode = $5 WHERE id = $1`,
      [customerId, addr.address || "", addr.city || "", addr.state || "", addr.pincode || ""]
    );
    return;
  }
  const customers = await readJson(CUSTOMERS_FILE, []);
  const idx = customers.findIndex((c) => c.id === customerId);
  if (idx === -1) return;
  customers[idx] = { ...customers[idx], ...addr };
  await writeJson(CUSTOMERS_FILE, customers);
}

// ---------- Orders & Totals ----------
export function computeCouponDiscount(subtotal, couponCode) {
  const code = String(couponCode || "").trim().toUpperCase();
  if (!code) return { discount: 0, appliedCode: null };
  if (code === "DUPPAT10" || code === "RAJASTHAN10") {
    return { discount: Math.round(subtotal * 0.1), appliedCode: code };
  }
  if (code === "WELCOME500") {
    return {
      discount: subtotal > 1500 ? 500 : Math.round(subtotal * 0.15),
      appliedCode: code,
    };
  }
  return { discount: 0, appliedCode: null };
}

export async function computeOrderTotals(items, couponCode = null) {
  const catalog = await listProducts(true);
  let subtotal = 0;
  const verifiedItems = [];

  for (const item of items) {
    const match = catalog.find((p) => p.id === item.productId && p.isActive !== false);
    if (!match) {
      throw new Error(`Invalid or unavailable product: ${String(item.productId || "unknown")}`);
    }
    const variants = Array.isArray(match.variants) ? match.variants : [];
    const requestedSize = String(item.selectedSize || "").trim();
    const matchedVariant =
      requestedSize && variants.length > 0
        ? variants.find((v) => v.size.toLowerCase() === requestedSize.toLowerCase())
        : null;
    const unitPrice = matchedVariant ? matchedVariant.price : match.price;
    const qty = Math.max(1, Math.min(50, Math.round(Number(item.quantity) || 1)));
    subtotal += unitPrice * qty;

    verifiedItems.push({
      productId: match.id,
      name: match.name,
      image: match.images[0],
      variant: String(item.variant || matchedVariant?.size || "Standard").slice(0, 80),
      selectedSize: matchedVariant?.size || requestedSize || undefined,
      quantity: qty,
      unitPrice,
    });
  }

  const { discount, appliedCode } = computeCouponDiscount(subtotal, couponCode);
  const shippingFee = subtotal >= 1999 ? 0 : 99;
  const total = Math.max(1, subtotal - discount + shippingFee);

  return { subtotal, discount, shippingFee, total, verifiedItems, appliedCode };
}

export async function findOrderByRazorpayPaymentId(paymentId) {
  if (!paymentId) return null;
  if (hasDatabase) {
    await ensureDbReady();
    const { rows } = await pool.query(
      "SELECT id FROM orders WHERE razorpay_payment_id = $1 LIMIT 1",
      [paymentId]
    );
    return rows[0] || null;
  }
  const orders = await readJson(ORDERS_FILE, []);
  return orders.find((o) => o.razorpayPaymentId === paymentId) || null;
}

export async function listOrders() {
  if (hasDatabase) {
    await ensureDbReady();
    const { rows } = await pool.query("SELECT * FROM orders ORDER BY created_at DESC");
    return rows.map(mapOrderRow);
  }
  const orders = await readJson(ORDERS_FILE, []);
  return orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createOrder(input) {
  const { subtotal, discount, shippingFee, total, verifiedItems, appliedCode } =
    await computeOrderTotals(input.items, input.couponCode);

  // Deduct stock on catalog items
  const catalog = await listProducts(true);
  for (const item of verifiedItems) {
    const match = catalog.find((p) => p.id === item.productId);
    if (match) {
      const nextStock = Math.max(0, (match.stockQty ?? 15) - item.quantity);
      await updateProduct(match.id, { stockQty: nextStock, inStock: nextStock > 0 });
    }
  }

  const existing = await listOrders();
  const orderNumber = 100101 + existing.length;
  const isVerifiedOnline = input.verifiedOnlinePayment === true;
  const paymentMethod = isVerifiedOnline ? "ONLINE" : "COD";
  const paymentStatus = isVerifiedOnline ? "PAID" : "COD_PENDING";

  const now = new Date().toISOString();
  const order = {
    id: `DUP-${orderNumber}`,
    customerId: input.customerId,
    status: "NEW",
    paymentMethod,
    paymentStatus,
    razorpayOrderId: isVerifiedOnline ? input.razorpayOrderId || undefined : undefined,
    razorpayPaymentId: isVerifiedOnline ? input.razorpayPaymentId || undefined : undefined,
    subtotal,
    discount,
    shippingFee,
    total,
    couponCode: appliedCode,
    customer: input.customer,
    items: verifiedItems,
    createdAt: now,
    updatedAt: now,
  };

  if (hasDatabase) {
    await ensureDbReady();
    await pool.query(
      `INSERT INTO orders (
        id, customer_id, status, payment_method, payment_status,
        razorpay_order_id, razorpay_payment_id, subtotal, discount,
        shipping_fee, total, coupon_code, customer, items
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14::jsonb)`,
      [
        order.id,
        order.customerId || null,
        order.status,
        order.paymentMethod,
        order.paymentStatus,
        order.razorpayOrderId || null,
        order.razorpayPaymentId || null,
        order.subtotal,
        order.discount,
        order.shippingFee,
        order.total,
        order.couponCode,
        JSON.stringify(order.customer),
        JSON.stringify(order.items),
      ]
    );
    return order;
  }

  await writeJson(ORDERS_FILE, [order, ...existing]);
  return order;
}

export async function updateOrderStatus(id, patch) {
  const all = await listOrders();
  const current = all.find((o) => o.id === id);
  if (!current) return null;

  if (patch.status === "CANCELLED" && current.status !== "CANCELLED") {
    const catalog = await listProducts(true);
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

  if (hasDatabase) {
    await ensureDbReady();
    await pool.query(
      `UPDATE orders SET status = $2, awb_code = $3, courier_name = $4, notes = $5, updated_at = NOW() WHERE id = $1`,
      [updated.id, updated.status, updated.awbCode || null, updated.courierName || null, updated.notes || null]
    );
    return updated;
  }

  const idx = all.findIndex((o) => o.id === id);
  all[idx] = updated;
  await writeJson(ORDERS_FILE, all);
  return updated;
}
