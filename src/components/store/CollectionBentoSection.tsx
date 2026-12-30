"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight, Sparkles } from "lucide-react";

export interface BentoCategoryItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  priceAnchor: string;
  image: string;
  imagePosition?: string;
  spanClass: string;
}

const BENTO_CATEGORIES: BentoCategoryItem[] = [
  {
    id: "bed-sheets",
    number: "01",
    title: "Bed Sheets",
    subtitle: "400 TC Organic Cotton",
    priceAnchor: "From ₹1,899",
    image: "/assets/explore_collections/Mustard and teal cotton bedding-2.png",
    spanClass: "col-span-1 aspect-[16/10] lg:aspect-auto lg:col-span-6 lg:row-span-2 lg:min-h-[420px]",
  },
  {
    id: "mal-dohars",
    number: "02",
    title: "Mal Dohars",
    subtitle: "Triple-Layer Mulmul",
    priceAnchor: "From ₹2,699",
    image: "/assets/explore_collections/Three Printed Dohars on Cream Linen-3.png",
    spanClass: "col-span-1 aspect-[16/10] lg:aspect-auto lg:col-span-3 lg:min-h-[200px]",
  },
  {
    id: "quilts",
    number: "03",
    title: "Quilts & Razais",
    subtitle: "Hand-Tagai Quilted",
    priceAnchor: "From ₹3,999",
    image: "/assets/explore_collections/Three Rolled Quilts on a Wooden Bench-1.png",
    spanClass: "col-span-1 aspect-[16/10] lg:aspect-auto lg:col-span-3 lg:min-h-[200px]",
  },
  {
    id: "dohars",
    number: "04",
    title: "Dohars",
    subtitle: "Botanical Reversible",
    priceAnchor: "From ₹2,499",
    image: "/assets/explore_collections/Three Floral Dohars on Oak-4.png",
    spanClass: "col-span-1 aspect-[16/10] lg:aspect-auto lg:col-span-3 lg:min-h-[200px]",
  },
  {
    id: "kalamkari-toranals",
    number: "05",
    title: "Kalamkari Toranals",
    subtitle: "Doorway Artistry",
    priceAnchor: "From ₹1,299",
    image: "/assets/explore_collections/Blue and red Kalamkari toranam overhead.png",
    spanClass: "col-span-1 aspect-[16/10] lg:aspect-auto lg:col-span-3 lg:min-h-[200px]",
  },
  {
    id: "tissue-holders",
    number: "06",
    title: "Tissue Holders",
    subtitle: "Quilted Tabletop",
    priceAnchor: "From ₹599",
    image: "/assets/explore_collections/Blue Floral Tissue Holder Still Life.png",
    spanClass: "col-span-1 aspect-[16/10] lg:aspect-auto lg:col-span-4 lg:min-h-[210px]",
  },
  {
    id: "frames",
    number: "07",
    title: "Artisan Frames",
    subtitle: "Textile Bordered",
    priceAnchor: "From ₹899",
    image: "/assets/explore_collections/Layered botanical prints on a clay shelf.png",
    spanClass: "col-span-1 aspect-[16/10] lg:aspect-auto lg:col-span-4 lg:min-h-[210px]",
  },
  {
    id: "block-print-books",
    number: "08",
    title: "Block Print Books",
    subtitle: "Hand-Bound Journals",
    priceAnchor: "From ₹699",
    image: "/assets/explore_collections/Artful block-print journals on sage.png",
    spanClass: "col-span-1 aspect-[16/10] lg:aspect-auto lg:col-span-4 lg:min-h-[210px]",
  },
];

const CRAFT_MARQUEE_ITEMS = [
  "Authentic Jaipur Block Prints",
  "Pure Cotton",
  "Traditional Craftsmanship",
  "Soft and Breathable",
  "Timeless Indian Designs",
  "Crafted for Cozy Living",
];

interface CollectionBentoSectionProps {
  onSelectCategory: (categoryId: string) => void;
}

export default function CollectionBentoSection({
  onSelectCategory,
}: CollectionBentoSectionProps) {
  return (
    <section id="collection-bento" className="w-full bg-[#F7F1E8]">
      {/* 1. Kinetic Craft Ribbon (Light Editorial Heritage Style) */}
      <div className="w-full bg-gradient-to-r from-[#EFE5D7] via-[#F5EDE1] to-[#EFE5D7] text-[#541827] py-2.5 overflow-hidden border-y border-[#DFD2C0]">
        <div className="animate-marquee flex items-center gap-7 sm:gap-9">
          {[...CRAFT_MARQUEE_ITEMS, ...CRAFT_MARQUEE_ITEMS].map((item, idx) => (
            <div key={`${item}-${idx}`} className="flex items-center gap-7 sm:gap-9 shrink-0">
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-semibold whitespace-nowrap">
                {item}
              </span>
              <span className="text-[#C28A42] text-[10px]">✦</span>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Asymmetric Editorial Bento Grid */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 py-6 sm:py-10 lg:py-14">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4 sm:mb-8"
        >
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.24em] text-[#C28A42] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated by Craft</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-normal text-[#29251F] mt-1">
              Explore Our Creations
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#736B63] max-w-md font-light">
            Tap any collection to preview artisanal pieces crafted in Jaipur and Sanganer.
          </p>
        </motion.div>

        {/* Bento Grid: 2-Column Tactile on Mobile, 12-Column Asymmetric on Desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-5">
          {BENTO_CATEGORIES.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onSelectCategory(item.id)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: 0.55,
                delay: Math.min(idx * 0.05, 0.3),
                ease: [0.22, 1, 0.36, 1],
              }}
              whileTap={{ scale: 0.985 }}
              className={`group relative overflow-hidden rounded-xl sm:rounded-2xl border border-[#E5DDD0] hover:border-[#C28A42] bg-[#EFE5D7] text-left cursor-pointer shadow-2xs hover:shadow-xl transition-all duration-300 ${item.spanClass}`}
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 1024px) 50vw, 33vw"
                className={`object-cover ${
                  item.imagePosition || "object-center"
                } transition-transform duration-700 ease-out group-hover:scale-105`}
              />

              {/* Bottom Editorial Gradient Scrim */}
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  background:
                    "linear-gradient(to top, rgba(24,18,14,0.86) 0%, rgba(24,18,14,0.28) 45%, rgba(24,18,14,0.04) 100%)",
                }}
              />

              {/* Top-Left Number & Top-Right Arrow (Desktop/SM only so mobile cards stay clean) */}
              <div className="hidden sm:flex absolute top-4 inset-x-4 items-center justify-between z-10">
                <span className="px-2 py-0.5 rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-[10px] font-mono text-[#E6B87A]">
                  {item.number}
                </span>
                <span className="w-8 h-8 rounded-full bg-white/90 text-[#541827] flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-[#541827] group-hover:text-white">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>

              {/* Bottom Category Copy & Price */}
              <div className="absolute bottom-2.5 inset-x-2.5 sm:bottom-5 sm:inset-x-5 z-10">
                <p className="hidden sm:block text-[10px] uppercase tracking-[0.2em] text-[#E6B87A] font-medium">
                  {item.subtitle}
                </p>
                <div className="flex items-end justify-between gap-1.5 mt-0.5">
                  <h3 className="font-serif text-sm sm:text-xl lg:text-2xl font-normal text-white leading-tight">
                    {item.title}
                  </h3>
                  <span className="text-[9px] sm:text-xs font-medium text-[#E6B87A] sm:text-[#F7F1E8]/90 whitespace-nowrap">
                    {item.priceAnchor}
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
