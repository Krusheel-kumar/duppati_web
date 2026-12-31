"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Package,
  CheckCircle2,
  AlertTriangle,
  Upload,
  X,
  Loader2,
  Eye,
  EyeOff,
  ShoppingBag,
  Lock,
  LogOut,
  Tag,
} from "lucide-react";
import {
  STORE_CATEGORY_TABS,
  type StoreCategoryRecord,
  type ProductVariant,
} from "@/data/storeCatalog";
import type { AdminProduct } from "@/lib/productRepo";
import type { OrderRecord } from "@/lib/orderRepo";
import AdminOrdersTab from "@/components/admin/AdminOrdersTab";
import AdminCategoriesTab from "@/components/admin/AdminCategoriesTab";
import { ADMIN_TOKEN_KEY, apiFetch } from "@/lib/api";

interface VariantFormRow {
  size: string;
  price: string;
  originalPrice: string;
  stockQty: string;
}

interface ProductFormState {
  name: string;
  tagline: string;
  storeCategory: string;
  craft: string;
  fabric: string;
  badge: string;
  price: string;
  originalPrice: string;
  stockQty: string;
  inStock: boolean;
  isActive: boolean;
  sizesText: string;
  variants: VariantFormRow[];
  description: string;
  detailsText: string;
  images: string[];
  colors: { name: string; hex: string }[];
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  tagline: "",
  storeCategory: "bed-sheets",
  craft: "Sanganeri Handblock",
  fabric: "400 TC Organic Cotton",
  badge: "",
  price: "1999",
  originalPrice: "2599",
  stockQty: "15",
  inStock: true,
  isActive: true,
  sizesText: "Queen (90×108 in), King (108×108 in)",
  variants: [],
  description: "",
  detailsText:
    "100% Pure Organic Cotton\nHandcrafted in Jaipur\nGentle machine wash cold",
  images: [],
  colors: [{ name: "Natural Ivory", hex: "#E7DAC6" }],
};

export default function AdminDashboardPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAuthed, setIsAuthed] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [adminTab, setAdminTab] = useState<"products" | "categories" | "orders">("products");
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<StoreCategoryRecord[]>(
    STORE_CATEGORY_TABS.filter((t) => t.id !== "all").map((t, i) => ({
      id: t.id,
      slug: t.id,
      name: t.label,
      presetSizes: ["Standard"],
      sortOrder: i + 1,
      isActive: true,
    }))
  );
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  // Modal & Form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/admin/products", { cache: "no-store" }, "admin");
      const data = (await res.json()) as { products?: AdminProduct[] };
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await apiFetch("/api/admin/categories", { cache: "no-store" }, "admin");
      if (res.ok) {
        const data = (await res.json()) as { categories?: StoreCategoryRecord[] };
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
      }
    } catch {
      // keep fallback
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await apiFetch("/api/admin/orders", { cache: "no-store" }, "admin");
      const data = (await res.json()) as { orders?: OrderRecord[] };
      if (Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const check = async () => {
      try {
        const res = await apiFetch("/api/admin/auth", { cache: "no-store" }, "admin");
        const data = (await res.json()) as { authenticated?: boolean };
        if (data.authenticated) {
          setIsAuthed(true);
          fetchProducts();
          fetchCategories();
          fetchOrders();
        }
      } finally {
        setCheckingAuth(false);
      }
    };
    check();
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await apiFetch(
        "/api/admin/auth",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: loginEmail, password: loginPassword }),
        },
        "admin"
      );
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.ok) {
        setLoginError(data.error || "Invalid credentials");
        return;
      }
      if (data.token) localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setIsAuthed(true);
      fetchProducts();
      fetchCategories();
      fetchOrders();
    } catch {
      setLoginError("Login failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleAdminLogout = async () => {
    await apiFetch("/api/admin/auth", { method: "DELETE" }, "admin");
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setIsAuthed(false);
    setProducts([]);
    setOrders([]);
  };

  const newOrdersCount = useMemo(
    () => orders.filter((o) => o.status === "NEW").length,
    [orders]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = activeCategory === "all" || p.storeCategory === activeCategory;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.craft.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, activeCategory, searchQuery]);

  const stats = useMemo(() => {
    const total = products.length;
    const active = products.filter((p) => p.isActive).length;
    const lowStock = products.filter((p) => p.stockQty > 0 && p.stockQty <= 5).length;
    const outOfStock = products.filter((p) => !p.inStock || p.stockQty <= 0).length;
    return { total, active, lowStock, outOfStock };
  }, [products]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setImageUrlInput("");
    setIsModalOpen(true);
  };

  const openEditModal = (product: AdminProduct) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      tagline: product.tagline,
      storeCategory: product.storeCategory,
      craft: product.craft,
      fabric: product.fabric,
      badge: product.badge || "",
      price: String(product.price),
      originalPrice: String(product.originalPrice),
      stockQty: String(product.stockQty ?? 15),
      inStock: product.inStock,
      isActive: product.isActive,
      sizesText: product.sizes.join(", "),
      variants: Array.isArray((product as AdminProduct & { variants?: ProductVariant[] }).variants)
        ? ((product as AdminProduct & { variants?: ProductVariant[] }).variants || []).map((v) => ({
            size: v.size,
            price: String(v.price),
            originalPrice: String(v.originalPrice),
            stockQty: String(v.stockQty ?? 10),
          }))
        : [],
      description: product.description,
      detailsText: product.details.join("\n"),
      images: [...product.images],
      colors: product.colors.length > 0 ? [...product.colors] : [{ name: "Ivory", hex: "#E7DAC6" }],
    });
    setFormError(null);
    setImageUrlInput("");
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    setFormError(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await apiFetch("/api/admin/upload", { method: "POST", body: fd }, "admin");
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          setFormError(data.error || `Upload failed for ${file.name}`);
          break;
        }
        uploadedUrls.push(data.url);
      }
      if (uploadedUrls.length > 0) {
        setForm((prev) => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
      }
    } catch {
      setFormError("Image upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError("Product name is required.");
      return;
    }
    setSaving(true);
    setFormError(null);

    const payload = {
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      storeCategory: form.storeCategory,
      craft: form.craft.trim(),
      fabric: form.fabric.trim(),
      badge: form.badge.trim() || undefined,
      price: Number(form.price) || 999,
      originalPrice: Number(form.originalPrice) || Number(form.price) || 999,
      stockQty: Math.max(0, Number(form.stockQty) || 0),
      inStock: form.inStock && (Number(form.stockQty) || 0) > 0,
      isActive: form.isActive,
      sizes: form.sizesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      variants: form.variants
        .filter((v) => v.size.trim())
        .map((v) => ({
          size: v.size.trim(),
          price: Number(v.price) || Number(form.price) || 999,
          originalPrice:
            Number(v.originalPrice) || Number(v.price) || Number(form.originalPrice) || 999,
          stockQty: Math.max(0, Number(v.stockQty) || 0),
        })),
      description: form.description.trim(),
      details: form.detailsText
        .split("\n")
        .map((d) => d.trim())
        .filter(Boolean),
      images: form.images,
      colors: form.colors.filter((c) => c.name.trim()),
    };

    try {
      const res = await apiFetch(
        editingId ? `/api/admin/products/${editingId}` : "/api/admin/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
        "admin"
      );

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem(ADMIN_TOKEN_KEY);
          setIsAuthed(false);
          setIsModalOpen(false);
          setLoginError("Admin session expired. Please sign in again.");
          return;
        }
        const err = (await res.json()) as { error?: string };
        setFormError(err.error || "Failed to save product");
        return;
      }

      setIsModalOpen(false);
      await fetchProducts();
    } catch {
      setFormError("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (product: AdminProduct) => {
    const nextActive = !product.isActive;
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, isActive: nextActive } : p))
    );
    await apiFetch(
      `/api/admin/products/${product.id}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      },
      "admin"
    );
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch(
        `/api/admin/products/${deleteTarget.id}`,
        {
          method: "DELETE",
        },
        "admin"
      );
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F7F1E8] flex items-center justify-center gap-2 text-sm text-[#736B63]">
        <Loader2 className="w-5 h-5 animate-spin text-[#541827]" />
        <span>Verifying admin session...</span>
      </div>
    );
  }

  if (!isAuthed) {
    return (
      <div className="min-h-screen bg-[#F7F1E8] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5DDD0] p-6 sm:p-8 shadow-[0_12px_36px_rgba(35,30,25,0.08)] space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <Image
                src="/assets/duppati_logo_clean.png"
                alt="DUPPATI"
                width={130}
                height={48}
                className="h-11 w-auto object-contain"
                priority
              />
            </div>
            <div className="w-8 h-[1.5px] bg-[#C28A42] mx-auto" />
            <h1 className="font-serif text-xl sm:text-2xl text-[#29251F]">
              Studio Admin
            </h1>
            <p className="text-xs text-[#736B63]">
              Authorized access for catalog and order management.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-sm focus:outline-none focus:bg-white focus:border-[#541827] transition"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] text-sm focus:outline-none focus:bg-white focus:border-[#541827] transition"
              />
            </div>

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full py-3 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition shadow-xs"
            >
              {loggingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              <span>Sign In</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F1E8] text-[#29251F]">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E5DDD0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-serif text-xl sm:text-2xl font-semibold text-[#541827] tracking-wide">
              DUPPATI
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6F0] border border-[#C28A42]/50 text-[10px] uppercase tracking-[0.18em] font-semibold text-[#C28A42]">
              Catalog Admin
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/store"
              target="_blank"
              className="px-3.5 py-2 rounded-full border border-[#E5DDD0] bg-[#FAF6F0] hover:border-[#541827] text-xs font-medium text-[#29251F] inline-flex items-center gap-1.5 transition"
            >
              <span className="hidden sm:inline">View Live Store</span>
              <span className="sm:hidden">Store</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#C28A42]" />
            </Link>

            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>

            <button
              type="button"
              onClick={handleAdminLogout}
              aria-label="Sign out of Admin"
              className="p-2 rounded-full border border-[#E5DDD0] bg-[#FAF6F0] hover:border-rose-400 text-[#736B63] hover:text-rose-600 cursor-pointer transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Admin Section Tabs: Products | Orders */}
        <div className="flex items-center gap-2 border-b border-[#E5DDD0] pb-3">
          <button
            type="button"
            onClick={() => setAdminTab("products")}
            className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 cursor-pointer transition ${
              adminTab === "products"
                ? "bg-[#541827] text-white"
                : "bg-white text-[#29251F] border border-[#E5DDD0] hover:border-[#C28A42]"
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Products ({products.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAdminTab("categories");
              fetchCategories();
            }}
            className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 cursor-pointer transition ${
              adminTab === "categories"
                ? "bg-[#541827] text-white"
                : "bg-white text-[#29251F] border border-[#E5DDD0] hover:border-[#C28A42]"
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Categories ({categories.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAdminTab("orders");
              fetchOrders();
            }}
            className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 cursor-pointer transition ${
              adminTab === "orders"
                ? "bg-[#541827] text-white"
                : "bg-white text-[#29251F] border border-[#E5DDD0] hover:border-[#C28A42]"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Orders ({orders.length})</span>
            {newOrdersCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#C28A42] text-white text-[10px] font-bold">
                {newOrdersCount} New
              </span>
            )}
          </button>
        </div>

        {adminTab === "categories" ? (
          <AdminCategoriesTab categories={categories} onRefresh={fetchCategories} />
        ) : adminTab === "orders" ? (
          <AdminOrdersTab
            orders={orders}
            onRefresh={fetchOrders}
            onStatusUpdated={(updated) =>
              setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
            }
          />
        ) : (
          <>
            {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-xl bg-white border border-[#E5DDD0]">
            <div className="flex items-center justify-between text-[#736B63] text-xs">
              <span>Total Products</span>
              <Package className="w-4 h-4 text-[#C28A42]" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl text-[#29251F] mt-1">{stats.total}</p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#E5DDD0]">
            <div className="flex items-center justify-between text-[#736B63] text-xs">
              <span>Active on Store</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl text-emerald-700 mt-1">{stats.active}</p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#E5DDD0]">
            <div className="flex items-center justify-between text-[#736B63] text-xs">
              <span>Low Stock (≤ 5)</span>
              <AlertTriangle className="w-4 h-4 text-amber-600" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl text-amber-700 mt-1">{stats.lowStock}</p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-[#E5DDD0]">
            <div className="flex items-center justify-between text-[#736B63] text-xs">
              <span>Out of Stock / Hidden</span>
              <EyeOff className="w-4 h-4 text-rose-600" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl text-[#541827] mt-1">
              {stats.outOfStock + (stats.total - stats.active)}
            </p>
          </div>
        </div>

        {/* Search & Category Tabs */}
        <div className="bg-white rounded-2xl border border-[#E5DDD0] p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#736B63] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by name, craft, or category..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-[#FAF6F0] border border-[#E5DDD0] text-xs sm:text-sm focus:outline-none focus:border-[#541827]"
              />
            </div>

            <span className="text-xs text-[#736B63]">
              Showing <strong>{filteredProducts.length}</strong> of {products.length} products
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {STORE_CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  activeCategory === tab.id
                    ? "bg-[#541827] text-white"
                    : "bg-[#FAF6F0] text-[#29251F] border border-[#E5DDD0] hover:border-[#C28A42]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-2xl border border-[#E5DDD0] overflow-hidden">
          {loading ? (
            <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#736B63]">
              <Loader2 className="w-5 h-5 animate-spin text-[#541827]" />
              <span>Loading catalog...</span>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="font-serif text-xl text-[#29251F]">No products found</p>
              <button
                type="button"
                onClick={openCreateModal}
                className="px-5 py-2.5 rounded-full bg-[#541827] text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                + Add First Product
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5DDD0] bg-[#FAF6F0] text-[10px] uppercase tracking-[0.16em] text-[#736B63]">
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Stock</th>
                    <th className="py-3.5 px-4">Visibility</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5DDD0] text-xs sm:text-sm">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-[#FAF6F0]/60 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-[#EFE5D7] shrink-0 border border-[#E5DDD0]">
                            <Image
                              src={product.images[0]}
                              alt={product.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-serif text-base text-[#29251F] font-medium truncate max-w-[240px]">
                              {product.name}
                            </p>
                            <p className="text-[11px] text-[#736B63] truncate max-w-[240px]">
                              {product.craft} • {product.fabric}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#E5DDD0] text-[11px] font-medium text-[#541827]">
                          {product.categoryLabel}
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-semibold text-[#29251F]">
                          ₹{product.price.toLocaleString("en-IN")}
                        </p>
                        {product.originalPrice > product.price && (
                          <p className="text-[11px] text-stone-400 line-through">
                            ₹{product.originalPrice.toLocaleString("en-IN")}
                          </p>
                        )}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            product.stockQty <= 0
                              ? "bg-rose-50 text-rose-700"
                              : product.stockQty <= 5
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {product.stockQty} in stock
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(product)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition ${
                            product.isActive
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                              : "bg-stone-100 border-stone-200 text-stone-600"
                          }`}
                        >
                          {product.isActive ? (
                            <>
                              <Eye className="w-3 h-3" />
                              <span>Live</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3" />
                              <span>Hidden</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label={`Edit ${product.name}`}
                            className="p-2 rounded-lg border border-[#E5DDD0] hover:border-[#541827] text-[#29251F] hover:text-[#541827] cursor-pointer transition"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`Delete ${product.name}`}
                            className="p-2 rounded-lg border border-[#E5DDD0] hover:border-rose-500 text-stone-500 hover:text-rose-600 cursor-pointer transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
          </>
        )}
      </main>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#231E19]/55 backdrop-blur-xs overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#FAF6F0] rounded-2xl border border-[#E5DDD0] shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col">
            <div className="px-5 sm:px-6 py-4 bg-white border-b border-[#E5DDD0] flex items-center justify-between">
              <h2 className="font-serif text-xl sm:text-2xl text-[#29251F]">
                {editingId ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full hover:bg-stone-100 text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex flex-col flex-1 min-h-0">
              {formError && (
                <div className="mx-5 sm:mx-6 mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium shrink-0">
                  {formError}
                </div>
              )}

              <div className="p-5 sm:p-6 flex-1 overflow-y-auto space-y-4">

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Sanganeri Lotus King Bedsheet"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={form.tagline}
                    onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                    placeholder="Short 1-line description"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Category *
                  </label>
                  <select
                    value={form.storeCategory}
                    onChange={(e) => setForm({ ...form, storeCategory: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Badge (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="Bestseller, New Arrival, Heirloom..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Craft
                  </label>
                  <input
                    type="text"
                    value={form.craft}
                    onChange={(e) => setForm({ ...form, craft: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Fabric
                  </label>
                  <input
                    type="text"
                    value={form.fabric}
                    onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Original MRP (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.stockQty}
                    onChange={(e) => setForm({ ...form, stockQty: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Sizes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.sizesText}
                    onChange={(e) => setForm({ ...form, sizesText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                  />
                </div>
              </div>

              {/* Per-Size Variant Pricing */}
              <div className="p-4 rounded-xl bg-white border border-[#E5DDD0] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="text-[11px] uppercase tracking-wider font-semibold text-[#736B63]">
                      Size &amp; Price Variants (Optional)
                    </label>
                    <p className="text-[11px] text-[#736B63]">
                      Set separate price &amp; stock for Single, Queen, King, Fitted, etc.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const cat = categories.find((c) => c.slug === form.storeCategory);
                        const preset = cat?.presetSizes || ["Single", "Queen", "King"];
                        setForm((prev) => ({
                          ...prev,
                          variants: preset.map((size) => ({
                            size,
                            price: prev.price || "1999",
                            originalPrice: prev.originalPrice || "2599",
                            stockQty: prev.stockQty || "10",
                          })),
                        }));
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#FAF6F0] border border-[#E5DDD0] hover:border-[#541827] text-[11px] font-semibold text-[#541827] cursor-pointer"
                    >
                      Load Category Sizes
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          variants: [
                            ...prev.variants,
                            {
                              size: "",
                              price: prev.price || "1999",
                              originalPrice: prev.originalPrice || "2599",
                              stockQty: "10",
                            },
                          ],
                        }))
                      }
                      className="px-3 py-1.5 rounded-full bg-[#541827] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Size</span>
                    </button>
                  </div>
                </div>

                {form.variants.length > 0 && (
                  <div className="space-y-2">
                    {form.variants.map((v, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          value={v.size}
                          onChange={(e) =>
                            setForm((prev) => {
                              const next = [...prev.variants];
                              next[idx] = { ...next[idx], size: e.target.value };
                              return { ...prev, variants: next };
                            })
                          }
                          placeholder="Size (e.g. King)"
                          className="col-span-5 px-2.5 py-2 rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] text-xs"
                        />
                        <input
                          type="number"
                          min={1}
                          value={v.price}
                          onChange={(e) =>
                            setForm((prev) => {
                              const next = [...prev.variants];
                              next[idx] = { ...next[idx], price: e.target.value };
                              return { ...prev, variants: next };
                            })
                          }
                          placeholder="Price"
                          className="col-span-2 px-2.5 py-2 rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] text-xs"
                        />
                        <input
                          type="number"
                          min={1}
                          value={v.originalPrice}
                          onChange={(e) =>
                            setForm((prev) => {
                              const next = [...prev.variants];
                              next[idx] = { ...next[idx], originalPrice: e.target.value };
                              return { ...prev, variants: next };
                            })
                          }
                          placeholder="MRP"
                          className="col-span-2 px-2.5 py-2 rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] text-xs"
                        />
                        <input
                          type="number"
                          min={0}
                          value={v.stockQty}
                          onChange={(e) =>
                            setForm((prev) => {
                              const next = [...prev.variants];
                              next[idx] = { ...next[idx], stockQty: e.target.value };
                              return { ...prev, variants: next };
                            })
                          }
                          placeholder="Qty"
                          className="col-span-2 px-2.5 py-2 rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              variants: prev.variants.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove size variant"
                          className="col-span-1 p-1.5 text-stone-400 hover:text-rose-600 cursor-pointer flex justify-center"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Image Uploader */}
              <div className="p-4 rounded-xl bg-white border border-[#E5DDD0] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] uppercase tracking-wider font-semibold text-[#736B63]">
                    Product Images ({form.images.length})
                  </label>
                  <label className="px-3 py-1.5 rounded-full bg-[#541827] text-white text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#41111d]">
                    {uploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploading ? "Uploading..." : "Upload Images"}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste /assets/... image path"
                    className="flex-1 px-3 py-2 rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!imageUrlInput.trim()) return;
                      setForm((prev) => ({
                        ...prev,
                        images: [...prev.images, imageUrlInput.trim()],
                      }));
                      setImageUrlInput("");
                    }}
                    className="px-3 py-2 rounded-lg bg-[#EFE5D7] text-[#541827] text-xs font-semibold cursor-pointer"
                  >
                    Add URL
                  </button>
                </div>

                {form.images.length > 0 && (
                  <div className="flex flex-wrap gap-3 pt-1">
                    {form.images.map((img, i) => (
                      <div
                        key={img + i}
                        className="relative w-20 h-24 rounded-lg overflow-hidden border border-[#E5DDD0] group bg-[#FAF6F0]"
                      >
                        <Image src={img} alt="" fill sizes="80px" className="object-cover" />
                        {i === 0 ? (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#541827] text-white text-[9px] font-semibold uppercase tracking-wider">
                            Cover
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => {
                                const next = [...prev.images];
                                const [picked] = next.splice(i, 1);
                                return { ...prev, images: [picked, ...next] };
                              })
                            }
                            className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-medium hover:bg-[#541827] cursor-pointer"
                          >
                            Set Cover
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, idx) => idx !== i),
                            }))
                          }
                          aria-label="Remove image"
                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center opacity-90 hover:opacity-100 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Description & Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-white border border-[#E5DDD0] text-xs focus:outline-none focus:border-[#541827]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                    Highlights (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.detailsText}
                    onChange={(e) => setForm({ ...form, detailsText: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg bg-white border border-[#E5DDD0] text-xs focus:outline-none focus:border-[#541827]"
                  />
                </div>
              </div>

              {/* Visibility Toggle + Save */}
              </div>

              <div className="px-5 sm:px-6 py-3.5 bg-white border-t border-[#E5DDD0] flex items-center justify-between gap-3 shrink-0">
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="accent-[#541827] w-4 h-4"
                  />
                  <span className="hidden sm:inline">Publish immediately on Storefront</span>
                  <span className="sm:hidden">Publish</span>
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-full border border-[#E5DDD0] bg-white text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{editingId ? "Save Changes" : "Create Product"}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#231E19]/55 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5DDD0] p-6 shadow-2xl space-y-4">
            <h3 className="font-serif text-xl text-[#29251F]">Delete Product?</h3>
            <p className="text-xs sm:text-sm text-[#736B63]">
              Are you sure you want to permanently remove{" "}
              <strong className="text-[#29251F]">{deleteTarget.name}</strong> from your catalog?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-full border border-[#E5DDD0] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
