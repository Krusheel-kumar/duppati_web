"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { Search, User, ShoppingBag, Heart, X, ArrowRight, Menu, ChevronDown } from "lucide-react";
import { useCart } from "@/context/CartContext";

export interface StoreNavbarProps {
  onSelectCategory?: (categoryId: string) => void;
  onOpenAccount: () => void;
  onOpenMobileSearch: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const ALL_COLLECTIONS = [
  { id: "bed-sheets", label: "Bed Sheets", note: "400 TC Organic Cotton" },
  { id: "mal-dohars", label: "Mal Dohars", note: "Featherlight Mulmul" },
  { id: "tissue-holders", label: "Tissue Holders", note: "Quilted Tabletop" },
  { id: "dohars", label: "Dohars", note: "3-Layer Reversible" },
  { id: "frames", label: "Frames", note: "Textile Bordered" },
  { id: "kalamkari-toranals", label: "Kalamkari Toranals", note: "Doorway Artistry" },
  { id: "quilts", label: "Quilts", note: "Hand-Tagai Razais" },
  { id: "block-print-books", label: "Block Print Books", note: "Artisan Journals" },
];

export default function StoreNavbar({
  onSelectCategory,
  onOpenAccount,
  onOpenMobileSearch,
  searchQuery,
  onSearchChange,
}: StoreNavbarProps) {
  const { cartCount, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [desktopSearchOpen, setDesktopSearchOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 18);

      const hasOpenOverlay = collectionsOpen || desktopSearchOpen || mobileMenuOpen;
      if (hasOpenOverlay || currentY < 64) {
        setHiddenOnScroll(false);
      } else if (currentY > lastY + 8) {
        setHiddenOnScroll(true);
      } else if (currentY < lastY - 6) {
        setHiddenOnScroll(false);
      }
      lastY = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [collectionsOpen, desktopSearchOpen, mobileMenuOpen]);

  const filteredSuggestions = ALL_COLLECTIONS.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ease-out will-change-transform ${
        hiddenOnScroll ? "-translate-y-full" : "translate-y-0"
      } ${
        scrolled
          ? "bg-[#F7F1E8]/95 backdrop-blur-xl shadow-[0_6px_24px_rgba(35,30,25,0.06)]"
          : "bg-[#F7F1E8]"
      }`}
    >
      {/* Top Delicate Antique-Brass Hairline */}
      <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#C28A42]/50 to-transparent" />

      {/* Slim 78px Modern Mewar Hybrid 3-Column Header */}
      <div className="max-w-[1600px] mx-auto px-2 sm:px-6 lg:px-10 h-16 sm:h-[70px] lg:h-[78px] grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-4">
        {/* 1. Left: Mobile Menu / Desktop Editorial Links with Rajasthani ✦ Separators */}
        <div className="flex items-center justify-start min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Open collections menu"
            className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-[#29251F] hover:bg-white/70 active:scale-95 transition cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5 stroke-[1.6]" />}
          </button>

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[11px] uppercase tracking-[0.18em] font-medium text-[#29251F]"
          >
            <button
              type="button"
              onClick={() => {
                setCollectionsOpen((v) => !v);
                setDesktopSearchOpen(false);
              }}
              className="inline-flex items-center gap-1 py-1 hover:text-[#541827] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Collections</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#C28A42] transition-transform duration-200 ${
                  collectionsOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <span aria-hidden="true" className="text-[#C28A42]/70 text-[9px]">
              ✦
            </span>

            <button
              type="button"
              onClick={() => onSelectCategory?.("bed-sheets")}
              className="py-1 hover:text-[#541827] transition-colors cursor-pointer whitespace-nowrap"
            >
              Bedding
            </button>

            <span aria-hidden="true" className="hidden xl:inline text-[#C28A42]/70 text-[9px]">
              ✦
            </span>

            <button
              type="button"
              onClick={() => onSelectCategory?.("kalamkari-toranals")}
              className="hidden xl:inline-block py-1 hover:text-[#541827] transition-colors cursor-pointer whitespace-nowrap"
            >
              Home &amp; Craft
            </button>

            <span aria-hidden="true" className="text-[#C28A42]/70 text-[9px]">
              ✦
            </span>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById("collection-bento");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
              className="py-1 hover:text-[#541827] transition-colors cursor-pointer whitespace-nowrap"
            >
              Explore
            </button>
          </nav>
        </div>

        {/* 2. Center: Proportional DUPPATI Logo with Minimal Rajasthani Brass Rules */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 shrink-0">
          <div className="hidden md:flex items-center gap-2 opacity-75">
            <span className="h-[1px] w-8 xl:w-14 bg-gradient-to-l from-[#C28A42] to-transparent" />
            <span className="text-[#C28A42] text-[8px]">✦</span>
            <span className="text-[#541827]/70 text-[7px]">◆</span>
          </div>

          <Link
            href="/store"
            className="relative flex items-center justify-center shrink-0 group px-1"
            aria-label="DUPPATI Cozy Home"
          >
            <div className="relative w-40 h-13 sm:w-52 sm:h-15 lg:w-64 lg:h-[70px]">
              <Image
                src="/assets/duppatilogo.png"
                alt="DUPPATI Cozy Home"
                fill
                priority
                sizes="(max-width: 640px) 160px, (max-width: 1024px) 208px, 256px"
                className="object-contain object-center transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-2 opacity-75">
            <span className="text-[#541827]/70 text-[7px]">◆</span>
            <span className="text-[#C28A42] text-[8px]">✦</span>
            <span className="h-[1px] w-8 xl:w-14 bg-gradient-to-r from-[#C28A42] to-transparent" />
          </div>
        </div>

        {/* 3. Right: Search + Account + Wishlist + Brass-Rimmed Bag */}
        <div className="flex items-center justify-end gap-1 sm:gap-2.5 lg:gap-3.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined" && window.innerWidth < 768) {
                onOpenMobileSearch();
              } else {
                setDesktopSearchOpen((v) => !v);
                setCollectionsOpen(false);
              }
            }}
            aria-label="Search collections"
            className="w-9 h-9 lg:w-auto lg:h-10 lg:px-3 rounded-full flex items-center justify-center gap-1.5 text-[#29251F] hover:bg-[#EFE5D7]/70 active:scale-95 transition cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.7]" />
            <span className="hidden lg:inline text-[11px] uppercase tracking-[0.16em] font-medium">
              Search
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            aria-label="Open Account"
            className="hidden sm:flex h-10 px-2 lg:px-3 rounded-full items-center gap-1.5 text-[#29251F] hover:bg-[#EFE5D7]/70 active:scale-95 transition cursor-pointer"
          >
            <User className="w-[18px] h-[18px] stroke-[1.7]" />
            <span className="hidden lg:inline text-[11px] uppercase tracking-[0.16em] font-medium">
              Account
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            aria-label="Saved Wishlist"
            className="hidden xl:flex w-9 h-9 rounded-full items-center justify-center text-[#29251F] hover:bg-[#EFE5D7]/70 active:scale-95 transition cursor-pointer"
          >
            <Heart className="w-[18px] h-[18px] stroke-[1.7]" />
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open Shopping Bag"
            className="relative w-10 h-10 rounded-full flex items-center justify-center text-[#29251F] hover:bg-[#EFE5D7]/70 active:scale-95 transition cursor-pointer"
          >
            <ShoppingBag className="w-[19px] h-[19px] stroke-[1.7]" />
            <motion.span
              key={cartCount}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 360, damping: 18 }}
              className="absolute top-1 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#541827] text-white text-[9px] font-bold flex items-center justify-center border border-[#F7F1E8]"
            >
              {cartCount}
            </motion.span>
          </button>
        </div>
      </div>

      {/* Signature 5px Repeating Sanganeri Lotus & Diamond Craft Border */}
      <div
        aria-hidden="true"
        className="w-full h-[5px] border-t border-b border-[#C28A42]/30 bg-[#FAF6F0]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='32' height='8' viewBox='0 0 32 8' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 4 L4 1 L8 4 L4 7 Z' fill='%23541827' fill-opacity='0.72'/%3E%3Cpath d='M13 4 C14.5 1.5, 17.5 1.5, 19 4 C17.5 6.5, 14.5 6.5, 13 4 Z' fill='%23C28A42' fill-opacity='0.85'/%3E%3Ccircle cx='26' cy='4' r='1.2' fill='%23541827' fill-opacity='0.4'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat-x",
          backgroundPosition: "center",
        }}
      />

      {/* Desktop Collections Mega-Dropdown */}
      <AnimatePresence>
        {collectionsOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="hidden lg:block border-b border-[#E5DDD0] bg-[#FAF6F0] overflow-hidden"
          >
            <div className="max-w-[1600px] mx-auto px-12 py-6 grid grid-cols-4 gap-3">
              {ALL_COLLECTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory?.(item.id);
                    setCollectionsOpen(false);
                  }}
                  className="p-3.5 rounded-xl bg-white border border-[#E5DDD0] hover:border-[#C28A42] text-left flex items-center justify-between group transition cursor-pointer"
                >
                  <div>
                    <p className="font-serif text-base text-[#29251F] group-hover:text-[#541827]">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-[#736B63] mt-0.5">{item.note}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#C28A42] opacity-70 group-hover:translate-x-0.5 group-hover:opacity-100 transition" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expandable Desktop Search Overlay Bar */}
      <AnimatePresence>
        {desktopSearchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="hidden md:block border-b border-[#E5DDD0] bg-[#FAF6F0] overflow-hidden"
          >
            <div className="max-w-3xl mx-auto px-6 py-4 space-y-3">
              <div className="flex items-center rounded-full border border-[#541827]/40 bg-white px-4 py-2.5 shadow-2xs">
                <Search className="w-4 h-4 text-[#736B63] shrink-0" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search bed sheets, mal dohars, kalamkari toranals, frames..."
                  aria-label="Search products"
                  className="flex-1 bg-transparent px-3 text-sm text-[#29251F] placeholder:text-[#736B63]/80 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange("");
                    setDesktopSearchOpen(false);
                  }}
                  aria-label="Close search"
                  className="p-1 text-stone-400 hover:text-[#29251F] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#C28A42] font-semibold mr-1">
                  Collections:
                </span>
                {filteredSuggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory?.(item.id);
                      setDesktopSearchOpen(false);
                    }}
                    className="px-3 py-1 rounded-full bg-white border border-[#E5DDD0] hover:border-[#541827] text-xs text-[#29251F] hover:text-[#541827] inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3 h-3 text-[#C28A42]" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Slide-Down Collections Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden border-b border-[#E5DDD0] bg-[#FAF6F0] overflow-hidden"
          >
            <div className="px-4 py-3 grid grid-cols-2 gap-2">
              {ALL_COLLECTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectCategory?.(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-2.5 rounded-lg bg-white border border-[#E5DDD0] text-left text-xs font-medium text-[#29251F] hover:border-[#541827] flex items-center justify-between cursor-pointer"
                >
                  <span className="truncate">{item.label}</span>
                  <ArrowRight className="w-3 h-3 text-[#C28A42] shrink-0" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
