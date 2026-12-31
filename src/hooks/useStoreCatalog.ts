"use client";

import { useState, useEffect, useCallback } from "react";
import {
  STORE_PRODUCTS,
  STORE_CATEGORY_TABS,
  StoreProduct,
  StoreCategoryRecord,
} from "@/data/storeCatalog";
import { apiFetch } from "@/lib/api";

const FALLBACK_CATEGORIES: StoreCategoryRecord[] = STORE_CATEGORY_TABS.filter(
  (t) => t.id !== "all"
).map((t, idx) => ({
  id: t.id,
  slug: t.id,
  name: t.label,
  presetSizes: ["Standard"],
  sortOrder: idx + 1,
  isActive: true,
}));

export function useStoreCatalog() {
  const [products, setProducts] = useState<StoreProduct[]>(STORE_PRODUCTS);
  const [categories, setCategories] = useState<StoreCategoryRecord[]>(FALLBACK_CATEGORIES);
  const [isLoaded, setIsLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        apiFetch("/api/products", { cache: "no-store" }),
        apiFetch("/api/categories", { cache: "no-store" }).catch(() => null),
      ]);
      if (prodRes.ok) {
        const data = (await prodRes.json()) as { products?: StoreProduct[] };
        if (Array.isArray(data.products)) {
          setProducts(data.products);
        }
      }
      if (catRes && catRes.ok) {
        const catData = (await catRes.json()) as { categories?: StoreCategoryRecord[] };
        if (Array.isArray(catData.categories) && catData.categories.length > 0) {
          setCategories(catData.categories);
        }
      }
    } catch {
      // Keep fallback catalog on network error
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    const onFocus = () => {
      refresh();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refresh]);

  return { products, categories, isLoaded, refresh };
}
