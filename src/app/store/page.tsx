"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import SplashScreen from "@/components/common/SplashScreen";
import StoreNavbar from "@/components/store/StoreNavbar";
import StoreBottomNav from "@/components/store/StoreBottomNav";
import AccountDrawer from "@/components/store/AccountDrawer";
import HeroShowcase, { HeroCategorySlide } from "@/components/store/HeroShowcase";
import CollectionBentoSection from "@/components/store/CollectionBentoSection";
import ProductShowcaseSection from "@/components/store/ProductShowcaseSection";
import QuickBuySheet from "@/components/store/QuickBuySheet";
import StoreFooter from "@/components/store/StoreFooter";
import PreviewNoticeBar from "@/components/store/PreviewNoticeBar";
import MobileSearchModal from "@/components/navigation/MobileSearchModal";
import CartDrawer from "@/components/cart/CartDrawer";
import RazorpayModal from "@/components/checkout/RazorpayModal";
import { StoreProduct } from "@/data/storeCatalog";

export default function StoreStagingPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHeroCategory] = useState<string>("bed-sheets");
  const [activeCatalogCategory, setActiveCatalogCategory] = useState<string>("all");
  const [quickBuyProduct, setQuickBuyProduct] = useState<StoreProduct | null>(null);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const scrollToCatalog = () => {
    const el = document.getElementById("product-showcase");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleSelectCategory = (categoryId: string) => {
    router.push(`/store/collections/${categoryId}`);
  };

  const handleOrderNow = (slide: HeroCategorySlide) => {
    router.push(`/store/collections/${slide.id}`);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F7F1E8] text-[#29251F] pb-16 lg:pb-0 selection:bg-[#541827] selection:text-white">
      {/* Entry Splash Screen */}
      <SplashScreen durationMs={2200} />

      {/* Pre-Launch Testing Notice */}
      <PreviewNoticeBar />

      {/* Section 1: Slim Auto-Hide Mewar Hybrid Navbar */}
      <StoreNavbar
        onSelectCategory={handleSelectCategory}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenMobileSearch={() => setIsMobileSearchOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (q.trim()) scrollToCatalog();
        }}
      />

      <main className="flex-1">
        {/* Section 2: 8-Category Luxury Auto-Rotating Hero */}
        <HeroShowcase activeSlideId={selectedHeroCategory} onOrderNow={handleOrderNow} />

        {/* Section 3: Kinetic Craft Ribbon + Asymmetric Bento Collection Grid */}
        <CollectionBentoSection onSelectCategory={handleSelectCategory} />

        {/* Section 4: Interactive 8-Category Product Showcase */}
        <ProductShowcaseSection
          activeCategory={activeCatalogCategory}
          onSelectCategory={setActiveCatalogCategory}
          searchQuery={searchQuery}
          onQuickBuy={setQuickBuyProduct}
        />
      </main>

      <StoreFooter />

      {/* Mobile App-Style Bottom Navigation */}
      <StoreBottomNav
        activeTab="home"
        onHome={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        onCategories={scrollToCatalog}
        onSearch={() => setIsMobileSearchOpen(true)}
        onAccount={() => setIsAccountOpen(true)}
      />

      {/* Drawers & Modals */}
      <QuickBuySheet
        product={quickBuyProduct}
        onClose={() => setQuickBuyProduct(null)}
      />

      <AccountDrawer isOpen={isAccountOpen} onClose={() => setIsAccountOpen(false)} />

      <MobileSearchModal
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
        onSelectProduct={(id) => router.push(`/store/products/${id}`)}
        onSelectCategory={handleSelectCategory}
      />

      <CartDrawer />
      <RazorpayModal />
    </div>
  );
}
