"use client";

import React from "react";
import { Home, Layers, Search, User, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface StoreBottomNavProps {
  activeTab?: "home" | "categories" | "search" | "account";
  onHome: () => void;
  onCategories: () => void;
  onSearch: () => void;
  onAccount: () => void;
}

export default function StoreBottomNav({
  activeTab = "home",
  onHome,
  onCategories,
  onSearch,
  onAccount,
}: StoreBottomNavProps) {
  const { cartCount, openCart } = useCart();

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-[#E5DDD0] px-2 pt-1.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] shadow-[0_-6px_28px_rgba(35,30,25,0.08)]"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        <button
          type="button"
          onClick={onHome}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition cursor-pointer active:scale-90 ${
            activeTab === "home" ? "text-[#541827]" : "text-stone-500 hover:text-[#541827]"
          }`}
        >
          <Home className={`w-5 h-5 ${activeTab === "home" ? "stroke-[2.4]" : "stroke-[1.8]"}`} />
          <span className="text-[10px] mt-0.5 font-semibold tracking-tight">Home</span>
          {activeTab === "home" && <span className="w-1 h-1 rounded-full bg-[#C28A42] mt-0.5" />}
        </button>

        <button
          type="button"
          onClick={onCategories}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition cursor-pointer active:scale-90 ${
            activeTab === "categories" ? "text-[#541827]" : "text-stone-500 hover:text-[#541827]"
          }`}
        >
          <Layers
            className={`w-5 h-5 ${activeTab === "categories" ? "stroke-[2.4]" : "stroke-[1.8]"}`}
          />
          <span className="text-[10px] mt-0.5 font-semibold tracking-tight">Collections</span>
        </button>

        <button
          type="button"
          onClick={onSearch}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-stone-500 hover:text-[#541827] transition cursor-pointer active:scale-90"
        >
          <Search className="w-5 h-5 stroke-[1.8]" />
          <span className="text-[10px] mt-0.5 font-semibold tracking-tight">Search</span>
        </button>

        <button
          type="button"
          onClick={onAccount}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-stone-500 hover:text-[#541827] transition cursor-pointer active:scale-90"
        >
          <User className="w-5 h-5 stroke-[1.8]" />
          <span className="text-[10px] mt-0.5 font-semibold tracking-tight">Account</span>
        </button>

        <button
          type="button"
          onClick={openCart}
          className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-[#541827] relative cursor-pointer active:scale-90"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5 stroke-[2]" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#C28A42] text-white text-[9px] font-bold flex items-center justify-center border-2 border-white">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5 font-semibold tracking-tight">Bag</span>
        </button>
      </div>
    </nav>
  );
}
