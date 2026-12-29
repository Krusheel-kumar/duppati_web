"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ChevronRight,
  Heart,
  ShoppingBag,
  Star,
  Check,
  SlidersHorizontal,
  Sparkles,
  Eye,
} from "lucide-react";
import StoreNavbar from "@/components/store/StoreNavbar";
import StoreBottomNav from "@/components/store/StoreBottomNav";
import AccountDrawer from "@/components/store/AccountDrawer";
import QuickBuySheet from "@/components/store/QuickBuySheet";
import StoreFooter from "@/components/store/StoreFooter";
import PreviewNoticeBar from "@/components/store/PreviewNoticeBar";
import MobileSearchModal from "@/components/navigation/MobileSearchModal";
import CartDrawer from "@/components/cart/CartDrawer";
import RazorpayModal from "@/components/checkout/RazorpayModal";
import {
  STORE_CATEGORY_TABS,
  StoreProduct,
} from "@/data/storeCatalog";
import { useStoreCatalog } from "@/hooks/useStoreCatalog";
import { HERO_CATEGORY_SLIDES } from "@/components/store/HeroShowcase";
import { useCart } from "@/context/CartContext";

function CategoryCollectionContent() {
  const params = useParams<{ category: string }>();
  const router = useRouter();
  const categorySlug = params?.category || "all";

  const { products: liveProducts } = useStoreCatalog();
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">(
    "featured"
  );
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [quickBuyProduct, setQuickBuyProduct] = useState<StoreProduct | null>(null);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const activeCategoryMeta =
    STORE_CATEGORY_TABS.find((t) => t.id === categorySlug) || STORE_CATEGORY_TABS[0];

  const heroMeta = HERO_CATEGORY_SLIDES.find((s) => s.id === categorySlug);

  // Products in this category
  const categoryProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = liveProducts.filter((p) => {
      const matchCat = categorySlug === "all" || p.storeCategory === categorySlug;
      const matchSize = selectedSize === "all" || p.sizes.includes(selectedSize);
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.craft.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q);
      return matchCat && matchSize && matchQuery;
    });

    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [liveProducts, categorySlug, selectedSize, searchQuery, sortBy]);

  // Unique sizes available in this category
  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    liveProducts.filter(
      (p) => categorySlug === "all" || p.storeCategory === categorySlug
    ).forEach((p) => p.sizes.forEach((s) => set.add(s)));
    return Array.from(set);
  }, [liveProducts, categorySlug]);

  const handleQuickAdd = (e: React.MouseEvent, product: StoreProduct) => {
    e.preventDefault();
    e.stopPropagation();
    const variant = `${product.colors[0]?.name || "Standard"} • ${
      product.sizes[0] || "Standard"
    }`;
    addToCart(product, variant, 1);
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 1500);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F7F1E8] text-[#29251F] pb-20 lg:pb-0 selection:bg-[#541827] selection:text-white">
      <PreviewNoticeBar />
      <StoreNavbar
        onSelectCategory={(id) => router.push(`/store/collections/${id}`)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenMobileSearch={() => setIsMobileSearchOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1">
        {/* Category Header Banner */}
        <section className="w-full bg-[#FAF6F0] border-b border-[#E5DDD0]">
          <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 py-6 sm:py-9">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-[11px] text-[#736B63] mb-3"
            >
              <Link href="/store" className="hover:text-[#541827] transition">
                Home
              </Link>
              <ChevronRight className="w-3 h-3" />
              <span className="text-[#541827] font-medium">{activeCategoryMeta.label}</span>
            </nav>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#C28A42] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{heroMeta?.eyebrow || "Jaipur Heritage Collection"}</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#29251F] mt-1">
                  {activeCategoryMeta.label}
                </h1>
                <p className="text-xs sm:text-sm text-[#736B63] mt-2 leading-relaxed">
                  {heroMeta?.subheadline ||
                    "Handcrafted Indian home textiles woven from pure organic cotton and stamped with botanical dyes."}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#736B63]" />
                <select
                  aria-label="Sort products"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as "featured" | "price-asc" | "price-desc" | "rating"
                    )
                  }
                  className="px-3.5 py-2 rounded-full bg-white border border-[#E5DDD0] text-xs text-[#29251F] focus:outline-none focus:border-[#541827] cursor-pointer"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {/* Category Switcher + Size Filter Pills */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {STORE_CATEGORY_TABS.map((tab) => {
                  const active = categorySlug === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setSelectedSize("all");
                        router.push(`/store/collections/${tab.id}`);
                      }}
                      className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                        active
                          ? "bg-[#541827] text-white shadow-2xs"
                          : "bg-white text-[#29251F] border border-[#E5DDD0] hover:border-[#C28A42]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {availableSizes.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
                  <span className="text-[10px] uppercase tracking-[0.16em] text-[#736B63] font-semibold shrink-0">
                    Size:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedSize("all")}
                    className={`shrink-0 px-3 py-1 rounded-full text-[11px] transition cursor-pointer ${
                      selectedSize === "all"
                        ? "bg-[#EFE5D7] text-[#541827] font-semibold border border-[#C28A42]"
                        : "bg-white/70 text-[#736B63] border border-[#E5DDD0]"
                    }`}
                  >
                    All Sizes
                  </button>
                  {availableSizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`shrink-0 px-3 py-1 rounded-full text-[11px] transition cursor-pointer ${
                        selectedSize === size
                          ? "bg-[#EFE5D7] text-[#541827] font-semibold border border-[#C28A42]"
                          : "bg-white/70 text-[#736B63] border border-[#E5DDD0]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Product Grid */}
        <section className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 py-8 sm:py-12">
          {categoryProducts.length === 0 ? (
            <div className="py-14 text-center bg-white rounded-2xl border border-[#E5DDD0]">
              <p className="font-serif text-xl text-[#29251F]">No products match your filter</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedSize("all");
                  setSearchQuery("");
                }}
                className="mt-4 px-5 py-2.5 rounded-full bg-[#541827] text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
              {categoryProducts.map((product, idx) => {
                const wishlisted = isWishlisted(product.id);
                const isJustAdded = justAddedId === product.id;

                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.2) }}
                    className="group flex flex-col"
                  >
                    {/* Clean Editorial Image -> Dedicated PDP */}
                    <Link
                      href={`/store/products/${product.id}`}
                      className="relative aspect-[3/3.8] sm:aspect-[4/4.6] w-full overflow-hidden rounded-lg bg-[#EFE5D7] block"
                    >
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className={`object-cover ${
                          product.imagePosition || "object-center"
                        } transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
                      />

                      {product.badge && (
                        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-xs bg-[#FAF6F0]/90 backdrop-blur-sm text-[#541827] text-[9px] uppercase tracking-[0.18em] font-semibold">
                          {product.badge}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                        aria-label="Save to wishlist"
                        className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer ${
                          wishlisted
                            ? "bg-[#541827] text-white"
                            : "bg-white/85 backdrop-blur-sm text-[#29251F] hover:bg-white hover:text-[#541827]"
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${wishlisted ? "fill-white" : "stroke-[1.8]"}`} />
                      </button>
                    </Link>

                    {/* Editorial Details */}
                    <div className="pt-3 flex-1 flex flex-col justify-between gap-2.5">
                      <Link href={`/store/products/${product.id}`} className="block">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-[#C28A42] font-semibold truncate">
                            {product.craft}
                          </p>
                          <span className="inline-flex items-center gap-0.5 text-[10px] text-[#736B63] shrink-0">
                            <Star className="w-2.5 h-2.5 fill-[#C28A42] text-[#C28A42]" />
                            <span className="font-medium text-[#29251F]">{product.rating}</span>
                          </span>
                        </div>
                        <h2 className="font-serif text-[15px] sm:text-[17px] text-[#29251F] group-hover:text-[#541827] leading-snug mt-0.5 line-clamp-1 transition-colors">
                          {product.name}
                        </h2>
                        <p className="text-[11px] text-[#736B63] mt-0.5 truncate">
                          {product.fabric}
                        </p>
                      </Link>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-sm sm:text-[15px] font-semibold text-[#29251F]">
                            ₹{product.price.toLocaleString("en-IN")}
                          </span>
                          {product.originalPrice > product.price && (
                            <span className="text-[10px] sm:text-xs text-stone-400 line-through">
                              ₹{product.originalPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {product.colors.map((c) => (
                            <span
                              key={c.name}
                              title={c.name}
                              className="w-3 h-3 rounded-full ring-1 ring-black/15 ring-offset-1 ring-offset-[#F7F1E8]"
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Always-Visible Architectural Add to Bag + Quick View */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, product)}
                          className={`flex-1 py-2.5 rounded-md border text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                            isJustAdded
                              ? "bg-emerald-700 border-emerald-700 text-white"
                              : "bg-white/85 border-[#541827]/30 text-[#541827] hover:bg-[#541827] hover:border-[#541827] hover:text-white shadow-2xs"
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Add to Bag</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setQuickBuyProduct(product)}
                          aria-label="Quick view"
                          className="w-9 h-[38px] rounded-md border border-[#E5DDD0] bg-white/85 hover:border-[#541827] text-[#29251F] flex items-center justify-center shrink-0 cursor-pointer transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <StoreFooter />

      <StoreBottomNav
        activeTab="categories"
        onHome={() => router.push("/store")}
        onCategories={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        onSearch={() => setIsMobileSearchOpen(true)}
        onAccount={() => setIsAccountOpen(true)}
      />

      <QuickBuySheet
        product={quickBuyProduct}
        onClose={() => setQuickBuyProduct(null)}
      />
      <AccountDrawer isOpen={isAccountOpen} onClose={() => setIsAccountOpen(false)} />
      <MobileSearchModal
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
        onSelectProduct={(id) => router.push(`/store/products/${id}`)}
        onSelectCategory={(id) => router.push(`/store/collections/${id}`)}
      />
      <CartDrawer />
      <RazorpayModal />
    </div>
  );
}

export default function CategoryCollectionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F1E8]" />}>
      <CategoryCollectionContent />
    </Suspense>
  );
}
