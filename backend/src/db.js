import pg from "pg";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SEED_FILE = path.join(__dirname, "seedCatalog.json");

export const hasDatabase = Boolean(process.env.DATABASE_URL);

export const pool = hasDatabase
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes("localhost")
        ? false
        : { rejectUnauthorized: false },
    })
  : null;

let initialized = false;

export async function ensureDbReady() {
  if (!pool || initialized) return;

  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      store_category TEXT NOT NULL,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      department TEXT NOT NULL DEFAULT 'bed_sanctuary',
      department_label TEXT NOT NULL DEFAULT '',
      subcategory TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '',
      category_label TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL,
      original_price INTEGER NOT NULL,
      discount_percent INTEGER NOT NULL DEFAULT 0,
      rating NUMERIC(3,1) NOT NULL DEFAULT 5.0,
      reviews_count INTEGER NOT NULL DEFAULT 1,
      craft TEXT NOT NULL DEFAULT '',
      fabric TEXT NOT NULL DEFAULT '',
      dimensions TEXT NOT NULL DEFAULT 'Standard',
      in_stock BOOLEAN NOT NULL DEFAULT true,
      is_active BOOLEAN NOT NULL DEFAULT true,
      stock_qty INTEGER NOT NULL DEFAULT 15,
      badge TEXT,
      image_position TEXT,
      images JSONB NOT NULL DEFAULT '[]'::jsonb,
      colors JSONB NOT NULL DEFAULT '[]'::jsonb,
      sizes JSONB NOT NULL DEFAULT '[]'::jsonb,
      description TEXT NOT NULL DEFAULT '',
      details JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      address TEXT DEFAULT '',
      city TEXT DEFAULT '',
      state TEXT DEFAULT '',
      pincode TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_id TEXT,
      status TEXT NOT NULL DEFAULT 'NEW',
      payment_method TEXT NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'PAID',
      razorpay_order_id TEXT,
      razorpay_payment_id TEXT,
      subtotal INTEGER NOT NULL,
      discount INTEGER NOT NULL DEFAULT 0,
      shipping_fee INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      coupon_code TEXT,
      customer JSONB NOT NULL,
      items JSONB NOT NULL,
      awb_code TEXT,
      courier_name TEXT,
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Seed products once if table is empty
  const { rows } = await pool.query("SELECT COUNT(*)::int AS cnt FROM products");
  if (rows[0].cnt === 0) {
    try {
      const raw = await fs.readFile(SEED_FILE, "utf-8");
      const seed = JSON.parse(raw);
      for (const p of seed) {
        await pool.query(
          `INSERT INTO products (
            id, store_category, name, tagline, department, department_label,
            subcategory, category, category_label, price, original_price,
            discount_percent, rating, reviews_count, craft, fabric, dimensions,
            in_stock, is_active, stock_qty, badge, image_position,
            images, colors, sizes, description, details
          ) VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,
            $18,$19,$20,$21,$22,$23::jsonb,$24::jsonb,$25::jsonb,$26,$27::jsonb
          ) ON CONFLICT (id) DO NOTHING`,
          [
            p.id,
            p.storeCategory,
            p.name,
            p.tagline || "",
            p.department || "bed_sanctuary",
            p.departmentLabel || p.categoryLabel || "",
            p.subcategory || p.categoryLabel || "",
            p.category || p.storeCategory,
            p.categoryLabel || "",
            p.price,
            p.originalPrice,
            p.discountPercent || 0,
            p.rating || 4.9,
            p.reviewsCount || 1,
            p.craft || "",
            p.fabric || "",
            p.dimensions || "Standard",
            p.inStock ?? true,
            p.isActive ?? true,
            p.stockQty ?? 18,
            p.badge || null,
            p.imagePosition || null,
            JSON.stringify(p.images || []),
            JSON.stringify(p.colors || []),
            JSON.stringify(p.sizes || ["Standard"]),
            p.description || "",
            JSON.stringify(p.details || []),
          ]
        );
      }
    } catch (err) {
      console.error("Product seed warning:", err);
    }
  }

  initialized = true;
}
