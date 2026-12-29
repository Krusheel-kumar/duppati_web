"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, Truck, RefreshCw, Sparkles } from "lucide-react";
import { STORE_CATEGORY_TABS } from "@/data/storeCatalog";

export default function StoreFooter() {
  const categories = STORE_CATEGORY_TABS.filter((t) => t.id !== "all");

  return (
    <footer className="w-full bg-[#231E19] text-[#F7F1E8] border-t border-[#3A322A]">
      {/* Craft & Trust Strip */}
      <div className="border-b border-[#3A322A] bg-[#1C1814]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#C28A42] shrink-0" />
            <span>Authentic Jaipur Block Prints</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#C28A42] shrink-0" />
            <span>100% Pure Organic Cotton</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-[#C28A42] shrink-0" />
            <span>Free Delivery Above ₹1,999</span>
          </div>
          <div className="flex items-center gap-2.5">
            <RefreshCw className="w-4 h-4 text-[#C28A42] shrink-0" />
            <span>Easy 7-Day Exchange</span>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Brand Column */}
        <div className="md:col-span-5 space-y-3">
          <span className="font-serif text-2xl sm:text-3xl tracking-[0.18em] text-[#F7F1E8]">
            DUPPATI
          </span>
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C28A42]">
            Cozy Home • Jaipur Craft
          </p>
          <p className="text-xs sm:text-sm text-[#D4C9BC] leading-relaxed max-w-md font-light">
            Handcrafted Indian home textiles — pure organic cotton bed sheets, featherlight mal
            dohars, hand-quilted razais, Kalamkari toranals, and artisan home accents woven for
            everyday living.
          </p>
        </div>

        {/* Collections Column */}
        <div className="md:col-span-4 space-y-3">
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#C28A42] font-semibold">
            Collections
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs text-[#D4C9BC]">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/store/collections/${cat.id}`}
                className="hover:text-white transition"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Policies & Support Column */}
        <div className="md:col-span-3 space-y-3">
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#C28A42] font-semibold">
            Policies &amp; Support
          </p>
          <ul className="space-y-2 text-xs text-[#D4C9BC]">
            <li>
              <Link href="/store/policies/shipping" className="hover:text-white transition">
                Shipping &amp; Delivery Policy
              </Link>
            </li>
            <li>
              <Link href="/store/policies/returns" className="hover:text-white transition">
                Returns &amp; Exchange Policy
              </Link>
            </li>
            <li>
              <Link href="/store/policies/privacy" className="hover:text-white transition">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/store/policies/terms" className="hover:text-white transition">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-[#3A322A] py-4 px-4 text-center text-[11px] text-[#A89C8E]">
        © 2026 DUPPATI Cozy Home. All rights reserved.
      </div>
    </footer>
  );
}
