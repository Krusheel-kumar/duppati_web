import fs from "fs/promises";
import path from "path";
import { STORE_PRODUCTS, StoreProduct } from "@/data/storeCatalog";

export interface AdminProduct extends StoreProduct {
  isActive: boolean;
  stockQty: number;
  createdAt: string;
  updatedAt: string;
}

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "duppati_data")
  : path.join(process.cwd(), "data");
const CATALOG_FILE = path.join(DATA_DIR, "catalog.json");

function seedDefaults(): AdminProduct[] {
  const now = new Date().toISOString();
  return STORE_PRODUCTS.map((p) => ({
    ...p,
    isActive: true,
    stockQty: 18,
    createdAt: now,
    updatedAt: now,
  }));
}

async function ensureCatalogFile(): Promise<AdminProduct[]> {
  try {
    const raw = await fs.readFile(CATALOG_FILE, "utf-8");
    const parsed = JSON.parse(raw) as AdminProduct[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // File does not exist yet — seed from STORE_PRODUCTS
  }

  const seeded = seedDefaults();
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CATALOG_FILE, JSON.stringify(seeded, null, 2), "utf-8");
  return seeded;
}

async function writeCatalogFile(products: AdminProduct[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CATALOG_FILE, JSON.stringify(products, null, 2), "utf-8");
}

export async function listProducts(includeInactive = false): Promise<AdminProduct[]> {
  const all = await ensureCatalogFile();
  return includeInactive ? all : all.filter((p) => p.isActive);
}

export async function getProductById(id: string): Promise<AdminProduct | null> {
  const all = await ensureCatalogFile();
  return all.find((p) => p.id === id) || null;
}

export async function createProduct(
  input: Partial<AdminProduct> & { name: string; storeCategory: string; price: number }
): Promise<AdminProduct> {
  const all = await ensureCatalogFile();
  const now = new Date().toISOString();
  const id = `prd-${Date.now().toString(36)}`;
  const price = Math.max(1, Math.round(Number(input.price) || 999));
  const originalPrice = Math.max(price, Math.round(Number(input.originalPrice) || price));
  const discountPercent =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const categoryLabelMap: Record<string, string> = {
    "bed-sheets": "Bed Sheets",
    "mal-dohars": "Mal Dohars",
    dohars: "Dohars",
    quilts: "Quilts",
    "kalamkari-toranals": "Kalamkari Toranals",
    "tissue-holders": "Tissue Holders",
    frames: "Frames",
    "block-print-books": "Block Print Books",
  };

  const categoryLabel = categoryLabelMap[input.storeCategory] || "Bed Sheets";

  const created: AdminProduct = {
    id,
    storeCategory: input.storeCategory,
    name: input.name.trim(),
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
      input.images && input.images.length > 0
        ? input.images
        : ["/assets/explore_collections/Mustard and teal cotton bedding-2.png"],
    colors:
      input.colors && input.colors.length > 0
        ? input.colors
        : [{ name: "Natural Ivory", hex: "#E7DAC6" }],
    sizes: input.sizes && input.sizes.length > 0 ? input.sizes : ["Standard"],
    description:
      input.description?.trim() ||
      "Handcrafted by Jaipur artisans using natural dyes and pure breathable cotton.",
    details:
      input.details && input.details.length > 0
        ? input.details
        : ["100% Pure Cotton", "Handcrafted in Jaipur", "Gentle wash in cold water"],
    createdAt: now,
    updatedAt: now,
  };

  const next = [created, ...all];
  await writeCatalogFile(next);
  return created;
}

export async function updateProduct(
  id: string,
  patch: Partial<AdminProduct>
): Promise<AdminProduct | null> {
  const all = await ensureCatalogFile();
  const idx = all.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  const current = all[idx];
  const price = patch.price !== undefined ? Math.max(1, Math.round(Number(patch.price))) : current.price;
  const originalPrice =
    patch.originalPrice !== undefined
      ? Math.max(price, Math.round(Number(patch.originalPrice)))
      : Math.max(price, current.originalPrice);
  const discountPercent =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  const updated: AdminProduct = {
    ...current,
    ...patch,
    id: current.id,
    price,
    originalPrice,
    discountPercent,
    updatedAt: new Date().toISOString(),
  };

  all[idx] = updated;
  await writeCatalogFile(all);
  return updated;
}

export async function deleteProduct(id: string): Promise<boolean> {
  const all = await ensureCatalogFile();
  const filtered = all.filter((p) => p.id !== id);
  if (filtered.length === all.length) return false;
  await writeCatalogFile(filtered);
  return true;
}
