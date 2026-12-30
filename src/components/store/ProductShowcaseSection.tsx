"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { Heart, ShoppingBag, Star, Check, SlidersHorizontal, Sparkles } from "lucide-react";
import {
  STORE_CATEGORY_TABS,
  StoreProduct,
} from "@/data/storeCatalog";
import { useStoreCatalog } from "@/hooks/useStoreCatalog";
import { useCart } from "@/context/CartContext";

interface ProductShowcaseSectionProps {
  activeCategory: string;
  onSelectCategory: (catId: string) => void;
  searchQuery: string;
  onQuickBuy: (product: StoreProduct) => void;
}

export default function ProductShowcaseSection({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onQuickBuy,
}: ProductShowcaseSectionProps) {
  const { products: liveProducts } = useStoreCatalog();
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">(
    "featured"
  );
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = liveProducts.filter((p) => {
      const matchCat = activeCategory === "all" || p.storeCategory === activeCategory;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.craft.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating") list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [liveProducts, activeCategory, searchQuery, sortBy]);

  const handleQuickAdd = (e: React.MouseEvent, product: StoreProduct) => {
    e.stopPropagation();
    const defaultVariant = `${product.colors[0]?.name || "Standard"} • ${
      product.sizes[0] || "Standard"
    }`;
    addToCart(product, defaultVariant, 1);
    setJustAddedId(product.id);
    setTimeout(() => setJustAddedId(null), 1500);
  };

  const activeTabLabel =
    STORE_CATEGORY_TABS.find((t) => t.id === activeCategory)?.label || "All Creations";

  return (
    <section
      id="product-showcase"
      className="w-full bg-[#FAF6F0] border-t border-[#E5DDD0] py-8 sm:py-12 lg:py-16"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10">
        {/* Header + Sort */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5 sm:mb-7">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#C28A42] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Handcrafted Collection</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal text-[#29251F] mt-1">
              {activeTabLabel}{" "}
              <span className="text-sm sm:text-base font-sans text-[#736B63] font-normal">
                ({filteredProducts.length})
              </span>
            </h2>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#736B63]" />
            <label htmlFor="store-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="store-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "price-asc" | "price-desc" | "rating")
              }
              className="px-3 py-1.5 rounded-full bg-white border border-[#E5DDD0] text-xs text-[#29251F] focus:outline-none focus:border-[#541827] cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Horizontally Scrollable Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-4 sm:mb-6 border-b border-[#E5DDD0]">
          {STORE_CATEGORY_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectCategory(tab.id)}
                className={`shrink-0 px-3.5 sm:px-4 py-2 rounded-full text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-[#541827] text-white shadow-xs"
                    : "bg-white text-[#29251F] border border-[#E5DDD0] hover:border-[#C28A42]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Product Grid: 2-column mobile, 3-column tablet, 4-column desktop */}
        {filteredProducts.length === 0 ? (
          <div className="py-12 text-center bg-white rounded-2xl border border-[#E5DDD0]">
            <p className="font-serif text-xl text-[#29251F]">No matching creations found</p>
            <p className="text-xs text-[#736B63] mt-1 mb-4">
              Try clearing your search or viewing all 8 collections.
            </p>
            <button
              type="button"
              onClick={() => onSelectCategory("all")}
              className="px-5 py-2.5 rounded-full bg-[#541827] text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
            >
              View All Creations
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
            {filteredProducts.map((product, idx) => {
              const wishlisted = isWishlisted(product.id);
              const isJustAdded = justAddedId === product.id;
              const isHovered = hoveredId === product.id;

              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.2) }}
                  onMouseEnter={() => setHoveredId(product.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onQuickBuy(product)}
                  className="group flex flex-col cursor-pointer"
                >
                  {/* Clean Editorial Image Frame */}
                  <Link
                    href={`/store/products/${product.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="relative aspect-[3/3.8] sm:aspect-[4/4.6] w-full overflow-hidden rounded-lg bg-[#EFE5D7] block"
                  >
                    <Image
                      src={
                        isHovered && product.images[1] ? product.images[1] : product.images[0]
                      }
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className={`object-cover ${
                        product.imagePosition || "object-center"
                      } transition-transform duration-700 ease-out group-hover:scale-[1.04]`}
                    />

                    {/* Subtle Top-Left Editorial Tag (No heavy pill) */}
                    {product.badge && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-xs bg-[#FAF6F0]/90 backdrop-blur-sm text-[#541827] text-[9px] uppercase tracking-[0.18em] font-semibold">
                        {product.badge}
                      </span>
                    )}

                    {/* Minimal Wishlist Heart */}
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

                    {product.images.length > 1 && (
                      <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/55 text-white text-[9px] font-medium tracking-wide">
                        +{product.images.length - 1} photos
                      </span>
                    )}
                  </Link>

                  {/* Clean Editorial Typography Below Image */}
                  <div className="pt-3 flex-1 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-[#C28A42] font-semibold truncate">
                          {product.craft}
                        </p>
                        <span className="inline-flex items-center gap-0.5 text-[10px] text-[#736B63] shrink-0">
                          <Star className="w-2.5 h-2.5 fill-[#C28A42] text-[#C28A42]" />
                          <span className="font-medium text-[#29251F]">{product.rating}</span>
                        </span>
                      </div>

                      <h3 className="font-serif text-[15px] sm:text-[17px] text-[#29251F] group-hover:text-[#541827] leading-snug mt-0.5 line-clamp-1 transition-colors">
                        {product.name}
                      </h3>

                      <p className="text-[11px] text-[#736B63] mt-0.5 truncate">{product.fabric}</p>
                    </div>

                    {/* Price + Color Swatches */}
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
                            className="w-3 h-3 rounded-full ring-1 ring-black/15 ring-offset-1 ring-offset-[#FAF6F0]"
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Always-Visible Architectural Add to Bag CTA (Desktop & Mobile) */}
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, product)}
                      className={`w-full py-2.5 rounded-md border text-[10px] sm:text-[11px] uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-1.5 transition-all duration-200 active:scale-[0.98] cursor-pointer ${
                        isJustAdded
                          ? "bg-emerald-700 border-emerald-700 text-white"
                          : "bg-white/80 border-[#541827]/30 text-[#541827] hover:bg-[#541827] hover:border-[#541827] hover:text-white shadow-2xs"
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added to Bag</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Add to Bag</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
