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

    ALTER TABLE products ADD COLUMN IF NOT EXISTS variants JSONB NOT NULL DEFAULT '[]'::jsonb;

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      preset_sizes JSONB NOT NULL DEFAULT '[]'::jsonb,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Seed default categories once if empty
  const catCount = await pool.query("SELECT COUNT(*)::int AS cnt FROM categories");
  if (catCount.rows[0].cnt === 0) {
    const defaultCats = [
      { id: "bed-sheets", slug: "bed-sheets", name: "Bed Sheets", subtitle: "400 TC Organic Cotton", coverImage: "/assets/explore_collections/Mustard and teal cotton bedding-2.png", presetSizes: ["Single (60×90 in)", "Queen (90×108 in)", "King (108×108 in)", "Super King (108×120 in)", "Fitted King"], sortOrder: 1 },
      { id: "mal-dohars", slug: "mal-dohars", name: "Mal Dohars", subtitle: "Triple-Layer Mulmul", coverImage: "/assets/explore_collections/Rolled quilted throws in sunlit room-2.png", presetSizes: ["Baby / Crib", "Single (60×90 in)", "Double (90×108 in)", "King (108×108 in)"], sortOrder: 2 },
      { id: "dohars", slug: "dohars", name: "Dohars", subtitle: "Botanical Reversible", coverImage: "/assets/explore_collections/Rolled quilted blankets in warm light-2.png", presetSizes: ["Single (60×90 in)", "Double (90×108 in)", "King (108×108 in)"], sortOrder: 3 },
      { id: "quilts", slug: "quilts", name: "Quilts", subtitle: "Hand-Tagai Quilted", coverImage: "/assets/explore_collections/Rolled floral quilts in sunlight-2.png", presetSizes: ["Single (60×90 in)", "Double (90×108 in)", "King (108×108 in)"], sortOrder: 4 },
      { id: "kalamkari-toranals", slug: "kalamkari-toranals", name: "Kalamkari Toranals", subtitle: "Doorway Artistry", coverImage: "/assets/explore_collections/Embroidered festive tapestry on white wall-2.png", presetSizes: ["Standard (3.5 ft)", "Wide Door (4.5 ft)"], sortOrder: 5 },
      { id: "tissue-holders", slug: "tissue-holders", name: "Tissue Holders", subtitle: "Block-Print Accents", coverImage: "/assets/explore_collections/Block-printed tissue box in sunlight-2.png", presetSizes: ["Standard Box"], sortOrder: 6 },
      { id: "frames", slug: "frames", name: "Frames", subtitle: "Jaipur Textile Art", coverImage: "/assets/explore_collections/Three framed botanical block prints-2.png", presetSizes: ["12×16 in", "16×20 in"], sortOrder: 7 },
      { id: "block-print-books", slug: "block-print-books", name: "Block Print Books", subtitle: "Artisan Journals", coverImage: "/assets/explore_collections/Block-printed fabric notebooks in sunlight-2.png", presetSizes: ["A5 Journal", "A4 Sketchbook"], sortOrder: 8 },
    ];
    for (const c of defaultCats) {
      await pool.query(
        `INSERT INTO categories (id, slug, name, subtitle, cover_image, preset_sizes, sort_order, is_active)
         VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,true) ON CONFLICT (id) DO NOTHING`,
        [c.id, c.slug, c.name, c.subtitle, c.coverImage, JSON.stringify(c.presetSizes), c.sortOrder]
      );
    }
  }

  // Remove any previously auto-seeded demo items (st-*) so only real admin-created products remain
  await pool.query("DELETE FROM products WHERE id LIKE 'st-%'");

  initialized = true;
}
