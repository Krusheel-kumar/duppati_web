"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Check,
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Truck,
  Plus,
  Minus,
  Zap,
} from "lucide-react";
import { StoreProduct } from "@/data/storeCatalog";
import { useCart } from "@/context/CartContext";

interface QuickBuySheetProps {
  product: StoreProduct | null;
  onClose: () => void;
}

export default function QuickBuySheet({ product, onClose }: QuickBuySheetProps) {
  const { addToCart, openCheckout } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;
    setSelectedImage(0);
    setSelectedColor(product.colors[0]?.name || "Standard");
    setSelectedSize(product.sizes[0] || "Standard");
    setQuantity(1);
  }, [product]);

  if (!product) return null;

  const variantLabel = `${selectedColor} • ${selectedSize}`;

  const handleAddToBag = () => {
    addToCart(product, variantLabel, quantity);
    onClose();
  };

  const handleExpressOrder = () => {
    addToCart(product, variantLabel, quantity);
    onClose();
    openCheckout();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-[#231E19]/55 backdrop-blur-xs"
        />

        {/* Bottom Sheet on Mobile, Centered Split Modal on Desktop */}
        <div className="fixed inset-x-0 bottom-0 sm:inset-0 flex items-end sm:items-center justify-center sm:p-6 pointer-events-none">
          <motion.div
            initial={{ y: "100%", opacity: 0.7 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="pointer-events-auto relative w-full sm:max-w-3xl max-h-[90dvh] rounded-t-2xl sm:rounded-2xl bg-[#FAF6F0] border border-[#E5DDD0] shadow-2xl overflow-hidden flex flex-col sm:grid sm:grid-cols-12"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-[#FAF6F0]">
              <span className="w-10 h-1 rounded-full bg-[#D4C9BC]" />
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md border border-[#E5DDD0] text-[#29251F] hover:text-[#541827] flex items-center justify-center shadow-xs cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left: Visual Gallery */}
            <div className="sm:col-span-5 bg-[#EFE5D7] p-3 sm:p-4 flex flex-col gap-2.5">
              <div className="relative w-full aspect-[4/3] sm:aspect-[3/4] rounded-xl overflow-hidden bg-white">
                <Image
                  src={product.images[selectedImage] || product.images[0]}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 340px"
                  className={`object-cover ${product.imagePosition || "object-center"}`}
                />
                {product.badge && (
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/92 text-[#541827] text-[10px] uppercase tracking-wider font-bold border border-[#C28A42]/40">
                    {product.badge}
                  </span>
                )}
              </div>

              {product.images.length > 1 && (
                <div className="flex items-center gap-2">
                  {product.images.map((img, i) => (
                    <button
                      key={img + i}
                      type="button"
                      onClick={() => setSelectedImage(i)}
                      className={`relative w-14 h-14 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                        selectedImage === i ? "border-[#541827]" : "border-transparent opacity-70"
                      }`}
                    >
                      <Image src={img} alt="" fill sizes="56px" className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Variant Selection & Express Ordering */}
            <div className="sm:col-span-7 p-4 sm:p-6 overflow-y-auto flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#C28A42] font-semibold">
                    <Sparkles className="w-3 h-3" />
                    <span>
                      {product.categoryLabel} • {product.craft}
                    </span>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl text-[#29251F] mt-1 leading-snug">
                    {product.name}
                  </h2>
                  <p className="text-xs text-[#736B63] mt-1">{product.tagline}</p>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-2.5">
                  <span className="text-xl sm:text-2xl font-semibold text-[#541827]">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-stone-400 line-through">
                    ₹{product.originalPrice.toLocaleString("en-IN")}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#541827]/10 text-[#541827] text-[10px] font-bold">
                    {product.discountPercent}% OFF
                  </span>
                </div>

                {/* Color Selector */}
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#736B63] font-semibold mb-2">
                    Colorway: <span className="text-[#29251F]">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c) => {
                      const active = selectedColor === c.name;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c.name)}
                          className={`px-3 py-1.5 rounded-full border text-xs flex items-center gap-2 transition cursor-pointer ${
                            active
                              ? "border-[#541827] bg-white text-[#541827] font-semibold shadow-2xs"
                              : "border-[#E5DDD0] bg-white/60 text-[#29251F]"
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span>{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Size Selector */}
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#736B63] font-semibold mb-2">
                    Select Size
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`px-3 py-1.5 rounded-lg border text-xs transition cursor-pointer ${
                            active
                              ? "border-[#541827] bg-[#541827] text-white font-semibold"
                              : "border-[#E5DDD0] bg-white text-[#29251F] hover:border-[#C28A42]"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Craft & Care Details */}
                <ul className="space-y-1.5 pt-1 border-t border-[#E5DDD0]">
                  {product.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-start gap-2 text-xs text-[#4A4037]"
                    >
                      <Check className="w-3.5 h-3.5 text-[#C28A42] shrink-0 mt-0.5" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sticky Thumb-Zone Action Footer */}
              <div className="pt-3 border-t border-[#E5DDD0] space-y-2.5">
                <div className="flex items-center gap-2.5">
                  {/* Quantity */}
                  <div className="flex items-center border border-[#E5DDD0] bg-white rounded-full px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[#29251F] hover:bg-stone-100 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center text-xs font-semibold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[#29251F] hover:bg-stone-100 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Add to Bag */}
                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className="flex-1 py-3 px-4 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-[0.16em] font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </button>
                </div>

                {/* Express Order */}
                <button
                  type="button"
                  onClick={handleExpressOrder}
                  className="w-full py-2.5 px-4 rounded-full bg-white hover:bg-[#EFE5D7]/60 text-[#541827] border border-[#541827]/35 text-[11px] uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-[#C28A42]" />
                  <span>Express Order (UPI / Card / COD)</span>
                </button>

                <div className="flex items-center justify-center gap-4 text-[10px] text-[#736B63]">
                  <span className="inline-flex items-center gap-1">
                    <Truck className="w-3 h-3 text-[#C28A42]" /> Free delivery above ₹1,999
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-[#C28A42]" /> 100% Pure Cotton
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
