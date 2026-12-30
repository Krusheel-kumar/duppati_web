"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight } from "lucide-react";

export interface HeroCategorySlide {
  id: string;
  number: string;
  category: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  priceAnchor: string;
  image: string;
  craftNote: string;
}

export const HERO_CATEGORY_SLIDES: HeroCategorySlide[] = [
  {
    id: "bed-sheets",
    number: "01",
    category: "Bed Sheets",
    eyebrow: "Signature Weave",
    headline: "Wake up to artistry.",
    subheadline: "Pure cotton block-print bedsheets stamped with botanical motifs in Jaipur.",
    priceAnchor: "Starting ₹1,899",
    image: "/assets/heroimages/Sunlit Jaipur bed linen artistry-1.png",
    craftNote: "100% Organic Cotton • Pre-Washed",
  },
  {
    id: "mal-dohars",
    number: "02",
    category: "Mal Dohars",
    eyebrow: "Featherlight Mulmul",
    headline: "Light as a cloud.",
    subheadline: "Soft, breathable mal dohars spun from fine combed mulmul for warm nights.",
    priceAnchor: "Starting ₹2,699",
    image: "/assets/heroimages/Sunlit mul dohars in a nursery-2.png",
    craftNote: "Triple-Layer Mulmul • Cloud Soft",
  },
  {
    id: "tissue-holders",
    number: "03",
    category: "Tissue Holders",
    eyebrow: "Tabletop Craft",
    headline: "The art of everyday.",
    subheadline: "Handblock-printed quilted cotton tissue holders that elevate dining & vanity spaces.",
    priceAnchor: "Starting ₹599",
    image: "/assets/heroimages/Botanical tissue holder on travertine-3.png",
    craftNote: "Quilted Cotton • Washable & Durable",
  },
  {
    id: "dohars",
    number: "04",
    category: "Dohars",
    eyebrow: "Summer Sanctuary",
    headline: "Comfort in every layer.",
    subheadline: "Three-layer artisanal cotton dohars with delicate borders and botanical dyes.",
    priceAnchor: "Starting ₹2,499",
    image: "/assets/heroimages/Sunlit blue-grey cotton dohar-4.png",
    craftNote: "3-Layer Reversible • Botanical Dyes",
  },
  {
    id: "frames",
    number: "05",
    category: "Frames",
    eyebrow: "Curated Walls",
    headline: "Art for the walls you call home.",
    subheadline: "Handcrafted decorative frames showcasing authentic Rajasthani block-print textiles.",
    priceAnchor: "Starting ₹899",
    image: "/assets/heroimages/Rajasthani textiles in elegant frames-5.png",
    craftNote: "Hand-Finished • Textile Framed",
  },
  {
    id: "kalamkari-toranals",
    number: "06",
    category: "Kalamkari Toranals",
    eyebrow: "Auspicious Thresholds",
    headline: "A welcome rooted in tradition.",
    subheadline: "Traditional narrative Kalamkari toranalu crafted with natural pigments.",
    priceAnchor: "Starting ₹1,299",
    image: "/assets/heroimages/Kalamkari welcome at a Jaipur doorway-6.png",
    craftNote: "Heritage Kalamkari • Natural Pigments",
  },
  {
    id: "quilts",
    number: "07",
    category: "Quilts",
    eyebrow: "Heirloom Warmth",
    headline: "Warmth, beautifully made.",
    subheadline: "Hand-quilted block-print razais filled with carded natural cotton wool.",
    priceAnchor: "Starting ₹3,999",
    image: "/assets/heroimages/Olive pomegranate block-print quilt-7.png",
    craftNote: "Hand-Tagai Quilted • Pure Cotton Fill",
  },
  {
    id: "block-print-books",
    number: "08",
    category: "Block Print Books",
    eyebrow: "Artisan Stationery",
    headline: "Stories worth keeping.",
    subheadline: "Cloth-bound journals wrapped in hand-stamped Sanganeri block-print textiles.",
    priceAnchor: "Starting ₹699",
    image: "/assets/heroimages/Jaipur block-print journals, beautifully styled-8.png",
    craftNote: "Hand-Bound • Teakwood Block Stamped",
  },
];

const SLIDE_DURATION_MS = 5000;

interface HeroShowcaseProps {
  activeSlideId?: string;
  onOrderNow: (slide: HeroCategorySlide) => void;
}

export default function HeroShowcase({ activeSlideId, onOrderNow }: HeroShowcaseProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!activeSlideId) return;
    const idx = HERO_CATEGORY_SLIDES.findIndex((s) => s.id === activeSlideId);
    if (idx !== -1) {
      setCurrentIndex(idx);
    }
  }, [activeSlideId]);

  const goToSlide = useCallback((index: number) => {
    const total = HERO_CATEGORY_SLIDES.length;
    setCurrentIndex(((index % total) + total) % total);
  }, []);

  const nextSlide = useCallback(() => goToSlide(currentIndex + 1), [currentIndex, goToSlide]);
  const prevSlide = useCallback(() => goToSlide(currentIndex - 1), [currentIndex, goToSlide]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_CATEGORY_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeSlide = HERO_CATEGORY_SLIDES[currentIndex];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    touchStartX.current = null;
  };

  return (
    <section
      aria-label="Featured Collections Hero"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full bg-[#F7F1E8] text-[#29251F] select-none border-b border-[#E5DDD0]"
    >
      {/* Editorial Lookbook Stage: 100% Uncropped 21:9 Photography on Mobile & Desktop */}
      <div className="w-full bg-gradient-to-b from-[#EDE1D1]/70 to-[#F7F1E8] pt-2 pb-1.5 lg:py-3">
        <div className="max-w-[1140px] mx-auto px-2.5 lg:px-6">
          <div className="relative w-full aspect-[21/9] overflow-hidden rounded-xl lg:rounded-2xl bg-[#EFE5D7] border border-[#C28A42]/25 lg:border-[#C28A42]/30 shadow-[0_6px_20px_rgba(35,30,25,0.07)] lg:shadow-[0_14px_40px_rgba(35,30,25,0.09)]">
            <AnimatePresence initial={false}>
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{
                  opacity: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
                  x: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                }}
                className="absolute inset-0 will-change-transform"
              >
                <Image
                  src={activeSlide.image}
                  alt={`${activeSlide.category} — ${activeSlide.headline}`}
                  fill
                  priority={currentIndex === 0}
                  quality={95}
                  sizes="(max-width: 1140px) 100vw, 1140px"
                  className="object-cover object-center"
                />
              </motion.div>
            </AnimatePresence>

            {/* Desktop-Only Clean "Order Now" Button Anchored Below Baked-In Left Headline */}
            <div className="hidden lg:block absolute left-10 bottom-6 z-20">
              <AnimatePresence mode="wait">
                <motion.button
                  key={`order-btn-${activeSlide.id}`}
                  type="button"
                  onClick={() => onOrderNow(activeSlide)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="group px-6 py-2.5 rounded-full bg-[#541827] hover:bg-[#6a1f32] text-white text-xs uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2 shadow-[0_8px_24px_rgba(84,24,39,0.32)] border border-[#C28A42]/65 ring-1 ring-[#C28A42]/30 ring-offset-2 ring-offset-[#F7F1E8]/20 transition-all active:scale-95 cursor-pointer"
                >
                  <span>Order Now</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </motion.button>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-Only Compact Action Strip Below Photo */}
      <div className="lg:hidden w-full bg-[#FAF6F0] px-3.5 pt-2.5 pb-2 flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="font-serif text-[17px] text-[#29251F] font-medium leading-tight truncate">
            {activeSlide.category}
          </h2>
          <p className="text-[11px] font-medium text-[#736B63] tracking-wide mt-0.5">
            {activeSlide.priceAnchor}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOrderNow(activeSlide)}
          className="shrink-0 group px-4 py-2 rounded-full bg-[#541827] hover:bg-[#6a1f32] text-white text-[10px] uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_12px_rgba(84,24,39,0.22)] border border-[#C28A42]/50 active:scale-95 transition cursor-pointer"
        >
          <span>Order Now</span>
          <ArrowRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
      </div>

      {/* Editorial 8-Category Pill & Progress Rail */}
      <div className="w-full bg-[#FAF6F0] border-t border-[#E5DDD0]/80">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-8 lg:px-12 py-2 lg:py-2.5">
          <div className="flex items-center justify-start lg:justify-center gap-2 sm:gap-3.5 overflow-x-auto no-scrollbar">
            {HERO_CATEGORY_SLIDES.map((slide, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={`relative shrink-0 px-3 py-1.5 rounded-full text-left transition-all cursor-pointer overflow-hidden ${
                    isActive
                      ? "bg-white text-[#541827] border border-[#C28A42]/50 shadow-2xs"
                      : "text-[#736B63] hover:text-[#29251F] border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-mono ${
                        isActive ? "text-[#C28A42] font-bold" : "text-[#736B63]/65"
                      }`}
                    >
                      {slide.number}
                    </span>
                    <span
                      className={`text-[11px] sm:text-xs whitespace-nowrap tracking-wide ${
                        isActive ? "font-semibold" : "font-normal"
                      }`}
                    >
                      {slide.category}
                    </span>
                  </div>

                  {/* Subtle 5-Second Gold Progress Bar Inside Active Pill */}
                  {isActive && (
                    <motion.span
                      key={`progress-${slide.id}-${isPaused}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: isPaused ? 0.35 : 1 }}
                      transition={{
                        duration: isPaused ? 0.2 : SLIDE_DURATION_MS / 1000,
                        ease: "linear",
                      }}
                      className="absolute bottom-0 inset-x-0 h-[2px] bg-[#C28A42] origin-left"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
