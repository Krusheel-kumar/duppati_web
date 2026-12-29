"use client";

import { useState, useEffect, useCallback } from "react";
import { STORE_PRODUCTS, StoreProduct } from "@/data/storeCatalog";
import { apiFetch } from "@/lib/api";

export function useStoreCatalog() {
  const [products, setProducts] = useState<StoreProduct[]>(STORE_PRODUCTS);
  const [isLoaded, setIsLoaded] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const res = await apiFetch("/api/products", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { products?: StoreProduct[] };
      if (Array.isArray(data.products)) {
        setProducts(data.products);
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

  return { products, isLoaded, refresh };
}
