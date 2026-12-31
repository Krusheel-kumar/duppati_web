"use client";

import React, { Suspense, useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Star,
  Check,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Truck,
  RefreshCw,
  Plus,
  Minus,
  Sparkles,
} from "lucide-react";
import StoreNavbar from "@/components/store/StoreNavbar";
import StoreBottomNav from "@/components/store/StoreBottomNav";
import StoreFooter from "@/components/store/StoreFooter";
import PreviewNoticeBar from "@/components/store/PreviewNoticeBar";
import AccountDrawer from "@/components/store/AccountDrawer";
import MobileSearchModal from "@/components/navigation/MobileSearchModal";
import CartDrawer from "@/components/cart/CartDrawer";
import RazorpayModal from "@/components/checkout/RazorpayModal";
import PincodeChecker from "@/components/pincode/PincodeChecker";
import { useStoreCatalog } from "@/hooks/useStoreCatalog";
import { useCart } from "@/context/CartContext";

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params?.id;

  const { products: liveProducts, isLoaded } = useStoreCatalog();

  const product = useMemo(
    () => liveProducts.find((p) => p.id === productId),
    [liveProducts, productId]
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return liveProducts
      .filter((p) => p.id !== product.id && p.storeCategory === product.storeCategory)
      .concat(
        liveProducts.filter(
          (p) => p.id !== product.id && p.storeCategory !== product.storeCategory
        )
      )
      .slice(0, 4);
  }, [liveProducts, product]);

  const { addToCart, openCheckout, toggleWishlist, isWishlisted } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product?.colors?.[0]?.name || "Standard");
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || "Standard");
  const [quantity, setQuantity] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedImage(0);
    setSelectedColor(product.colors?.[0]?.name || "Standard");
    setSelectedSize(product.sizes?.[0] || "Standard");
    setQuantity(1);
  }, [product]);

  const wishlisted = product ? isWishlisted(product.id) : false;
  const variantLabel = `${selectedColor} • ${selectedSize}`;
  const activeVariant = useMemo(
    () => product?.variants?.find((v) => v.size === selectedSize),
    [product?.variants, selectedSize]
  );
  const displayPrice = activeVariant?.price ?? product?.price ?? 0;
  const displayOriginalPrice = activeVariant?.originalPrice ?? product?.originalPrice ?? 0;
  const displayDiscount =
    displayOriginalPrice > displayPrice
      ? Math.round(((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100)
      : product?.discountPercent ?? 0;
  const displayInStock = activeVariant ? activeVariant.stockQty > 0 : product?.inStock ?? true;

  const handleAddToBag = () => {
    if (!product) return;
    addToCart(product, variantLabel, quantity, selectedSize);
  };

  const handleExpressBuy = () => {
    if (!product) return;
    addToCart(product, variantLabel, quantity, selectedSize);
    openCheckout();
  };

  const galleryRef = useRef<HTMLDivElement>(null);
  const scrollToImage = (index: number) => {
    if (!product) return;
    const clamped = Math.max(0, Math.min(index, product.images.length - 1));
    setSelectedImage(clamped);
    if (galleryRef.current) {
      galleryRef.current.scrollTo({
        left: clamped * galleryRef.current.clientWidth,
        behavior: "smooth",
      });
    }
  };

  if (!isLoaded && !product) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F7F1E8] text-[#736B63] gap-3">
        <div className="w-7 h-7 rounded-full border-2 border-[#541827] border-t-transparent animate-spin" />
        <p className="text-xs uppercase tracking-[0.18em]">Loading creation...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F7F1E8] text-[#29251F] px-4 text-center gap-4">
        <h1 className="font-serif text-2xl sm:text-3xl">Creation Not Found</h1>
        <p className="text-xs sm:text-sm text-[#736B63] max-w-md">
          This piece may have been moved or removed from the catalog.
        </p>
        <Link
          href="/store"
          className="px-6 py-2.5 rounded-full bg-[#541827] text-white text-xs uppercase tracking-[0.16em] font-semibold"
        >
          Back to Store
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F7F1E8] text-[#29251F] pb-32 lg:pb-0 selection:bg-[#541827] selection:text-white">
      <PreviewNoticeBar />
      <StoreNavbar
        onSelectCategory={(id) => router.push(`/store/collections/${id}`)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenMobileSearch={() => setIsMobileSearchOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-10 py-5 sm:py-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-[11px] text-[#736B63] mb-4 sm:mb-6 overflow-x-auto no-scrollbar whitespace-nowrap"
        >
          <Link href="/store" className="hover:text-[#541827]">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 shrink-0" />
          <Link
            href={`/store/collections/${product.storeCategory}`}
            className="hover:text-[#541827]"
          >
            {product.categoryLabel}
          </Link>
          <ChevronRight className="w-3 h-3 shrink-0" />
          <span className="text-[#541827] font-medium truncate">{product.name}</span>
        </nav>

        {/* Split PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Left: Horizontal Swipeable Gallery (7 cols on Desktop) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="relative aspect-[4/4.2] sm:aspect-[4/3.6] w-full rounded-2xl overflow-hidden bg-[#EFE5D7] border border-[#E5DDD0]">
              <div
                ref={galleryRef}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  if (el.clientWidth > 0) {
                    const idx = Math.round(el.scrollLeft / el.clientWidth);
                    if (idx !== selectedImage) setSelectedImage(idx);
                  }
                }}
                className="flex w-full h-full overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar"
              >
                {product.images.map((img, i) => (
                  <div key={img + i} className="relative w-full h-full shrink-0 snap-center">
                    <Image
                      src={img}
                      alt={`${product.name} - photo ${i + 1}`}
                      fill
                      priority={i === 0}
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className={`object-cover ${product.imagePosition || "object-center"}`}
                    />
                  </div>
                ))}
              </div>

              {product.badge && (
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/92 backdrop-blur-md text-[#541827] text-[10px] uppercase tracking-wider font-bold border border-[#C28A42]/40 pointer-events-none">
                  {product.badge}
                </span>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center border transition cursor-pointer shadow-xs ${
                  wishlisted
                    ? "bg-[#541827] text-white border-[#541827]"
                    : "bg-white/92 text-[#29251F] border-[#E5DDD0]"
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? "fill-white" : ""}`} />
              </button>

              {product.images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => scrollToImage(selectedImage - 1)}
                    disabled={selectedImage === 0}
                    aria-label="Previous image"
                    className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#29251F] items-center justify-center shadow-sm border border-[#E5DDD0] disabled:opacity-30 cursor-pointer transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToImage(selectedImage + 1)}
                    disabled={selectedImage === product.images.length - 1}
                    aria-label="Next image"
                    className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#29251F] items-center justify-center shadow-sm border border-[#E5DDD0] disabled:opacity-30 cursor-pointer transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-xs">
                    {product.images.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => scrollToImage(i)}
                        aria-label={`View image ${i + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          selectedImage === i ? "w-4 bg-white" : "w-1.5 bg-white/55"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => scrollToImage(i)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition shrink-0 cursor-pointer ${
                      selectedImage === i
                        ? "border-[#541827] shadow-xs"
                        : "border-[#E5DDD0] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Sticky Product Specs & Express Ordering (5 cols on Desktop) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5 bg-white rounded-2xl border border-[#E5DDD0] p-5 sm:p-7 shadow-2xs">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#C28A42] font-semibold">
                  <Sparkles className="w-3 h-3" />
                  <span>{product.craft}</span>
                </span>
                <div className="flex items-center gap-1 text-xs">
                  <Star className="w-3.5 h-3.5 fill-[#C28A42] text-[#C28A42]" />
                  <span className="font-semibold">{product.rating}</span>
                  <span className="text-[#736B63]">({product.reviewsCount} reviews)</span>
                </div>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl text-[#29251F] mt-1.5 leading-snug">
                {product.name}
              </h1>
              <p className="text-xs sm:text-sm text-[#736B63] mt-1">{product.tagline}</p>
            </div>

            {/* Price & Small-Batch Scarcity Cue */}
            <div className="pb-4 border-b border-[#E5DDD0] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-semibold text-[#541827]">
                  ₹{displayPrice.toLocaleString("en-IN")}
                </span>
                {displayOriginalPrice > displayPrice && (
                  <>
                    <span className="text-sm text-stone-400 line-through">
                      ₹{displayOriginalPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#541827]/10 text-[#541827] text-[11px] font-bold">
                      Save {displayDiscount}%
                    </span>
                  </>
                )}
              </div>
              <span
                className={`text-[11px] px-2.5 py-1 rounded-full font-medium ${
                  displayInStock
                    ? "text-emerald-800 bg-emerald-50"
                    : "text-rose-700 bg-rose-50"
                }`}
              >
                {displayInStock ? "In Stock • Ships in 24h" : "Out of Stock"}
              </span>
            </div>

            {/* Colorway */}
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
                      className={`px-3.5 py-2 rounded-full border text-xs flex items-center gap-2 transition cursor-pointer ${
                        active
                          ? "border-[#541827] bg-[#FAF6F0] text-[#541827] font-semibold"
                          : "border-[#E5DDD0] bg-white text-[#29251F]"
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

            {/* Size */}
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#736B63] font-semibold mb-2">
                Size
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  const vInfo = product.variants?.find((v) => v.size === size);
                  const outOfStock = vInfo ? vInfo.stockQty <= 0 : false;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-2 rounded-xl border text-xs transition cursor-pointer ${
                        active
                          ? "border-[#541827] bg-[#541827] text-white font-semibold"
                          : outOfStock
                          ? "border-[#E5DDD0] bg-stone-100 text-stone-400 line-through"
                          : "border-[#E5DDD0] bg-[#FAF6F0] text-[#29251F] hover:border-[#C28A42]"
                      }`}
                    >
                      {size}
                      {vInfo && (
                        <span className={`ml-1.5 text-[10px] ${active ? "text-white/80" : "text-[#736B63]"}`}>
                          ₹{vInfo.price.toLocaleString("en-IN")}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Desktop Action Buttons */}
            <div className="hidden lg:block space-y-2.5 pt-2">
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#E5DDD0] bg-[#FAF6F0] rounded-full px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToBag}
                  className="flex-1 py-3.5 px-5 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleExpressBuy}
                className="w-full py-3 px-5 rounded-full bg-[#FAF6F0] hover:bg-[#EFE5D7] text-[#541827] border border-[#C28A42]/60 text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Zap className="w-4 h-4 text-[#C28A42]" />
                <span>Express Order (UPI / Card / COD)</span>
              </button>
            </div>

            {/* Live Pincode ETA */}
            <PincodeChecker compact />

            {/* Trust Signals */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E5DDD0] text-center">
              <div className="p-2 rounded-lg bg-[#FAF6F0]">
                <ShieldCheck className="w-4 h-4 text-[#C28A42] mx-auto mb-1" />
                <p className="text-[10px] font-medium text-[#29251F]">100% Pure Cotton</p>
              </div>
              <div className="p-2 rounded-lg bg-[#FAF6F0]">
                <Truck className="w-4 h-4 text-[#C28A42] mx-auto mb-1" />
                <p className="text-[10px] font-medium text-[#29251F]">Free Ship ₹1,999+</p>
              </div>
              <div className="p-2 rounded-lg bg-[#FAF6F0]">
                <RefreshCw className="w-4 h-4 text-[#C28A42] mx-auto mb-1" />
                <p className="text-[10px] font-medium text-[#29251F]">7-Day Exchange</p>
              </div>
            </div>

            {/* Description & Craft Details */}
            <div className="space-y-3 pt-2 border-t border-[#E5DDD0]">
              <p className="text-xs sm:text-sm text-[#4A4037] leading-relaxed">
                {product.description}
              </p>
              <ul className="space-y-1.5">
                {product.details.map((d) => (
                  <li key={d} className="flex items-start gap-2 text-xs text-[#4A4037]">
                    <Check className="w-3.5 h-3.5 text-[#C28A42] shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Related Creations */}
        <section className="mt-12 sm:mt-16 pt-8 border-t border-[#E5DDD0]">
          <h2 className="font-serif text-2xl sm:text-3xl text-[#29251F] mb-5">
            Pair With Your Home
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {relatedProducts.map((item) => (
              <Link
                key={item.id}
                href={`/store/products/${item.id}`}
                className="group bg-white rounded-xl border border-[#E5DDD0] hover:border-[#C28A42] overflow-hidden transition"
              >
                <div className="relative aspect-[3/4] bg-[#EFE5D7] overflow-hidden">
                  <Image
                    src={item.images[0]}
                    alt={item.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className={`object-cover ${
                      item.imagePosition || "object-center"
                    } transition-transform duration-500 group-hover:scale-105`}
                  />
                </div>
                <div className="p-3">
                  <p className="text-[10px] uppercase tracking-wider text-[#C28A42] font-semibold">
                    {item.categoryLabel}
                  </p>
                  <h3 className="font-serif text-sm sm:text-base text-[#29251F] mt-0.5 line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#541827] mt-1">
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <StoreFooter />

      {/* Sticky Thumb-Zone Mobile Checkout Bar */}
      <div className="lg:hidden fixed bottom-[60px] inset-x-0 z-30 bg-white/96 backdrop-blur-xl border-t border-[#E5DDD0] px-3 py-2.5 flex items-center justify-between gap-2.5 shadow-[0_-6px_20px_rgba(35,30,25,0.08)]">
        <div className="shrink-0">
          <p className="text-sm font-bold text-[#541827]">
            ₹{product.price.toLocaleString("en-IN")}
          </p>
          <p className="text-[10px] text-[#736B63] truncate max-w-[110px]">{selectedSize}</p>
        </div>
        <button
          type="button"
          onClick={handleAddToBag}
          className="flex-1 py-2.5 px-3 rounded-full bg-[#FAF6F0] border border-[#541827] text-[#541827] text-[11px] uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
        <button
          type="button"
          onClick={handleExpressBuy}
          className="flex-1 py-2.5 px-3 rounded-full bg-[#541827] text-white text-[11px] uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 text-[#C28A42]" />
          <span>Buy Now</span>
        </button>
      </div>

      <StoreBottomNav
        activeTab="categories"
        onHome={() => router.push("/store")}
        onCategories={() => router.push(`/store/collections/${product.storeCategory}`)}
        onSearch={() => setIsMobileSearchOpen(true)}
        onAccount={() => setIsAccountOpen(true)}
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

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F1E8]" />}>
      <ProductDetailContent />
    </Suspense>
  );
}
