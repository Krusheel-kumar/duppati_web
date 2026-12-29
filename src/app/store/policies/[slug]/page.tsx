"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import StoreNavbar from "@/components/store/StoreNavbar";
import StoreBottomNav from "@/components/store/StoreBottomNav";
import StoreFooter from "@/components/store/StoreFooter";
import AccountDrawer from "@/components/store/AccountDrawer";
import MobileSearchModal from "@/components/navigation/MobileSearchModal";
import CartDrawer from "@/components/cart/CartDrawer";
import RazorpayModal from "@/components/checkout/RazorpayModal";

const POLICIES: Record<
  string,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  shipping: {
    title: "Shipping & Delivery Policy",
    updated: "Updated December 2026",
    sections: [
      {
        heading: "Dispatch & Processing Time",
        body: "All in-stock handcrafted pieces are dispatched from our Jaipur studio within 24–48 business hours. You will receive an AWB tracking number once your order ships.",
      },
      {
        heading: "Delivery Timelines & Charges",
        body: "Orders above ₹1,999 qualify for complimentary express shipping across India. Orders below ₹1,999 carry a flat ₹99 shipping fee. Metro cities typically deliver in 2–4 business days; rest of India in 4–7 business days.",
      },
      {
        heading: "Cash on Delivery (COD)",
        body: "COD is available on serviceable Indian pincodes. Please ensure someone is available at the delivery address to receive the parcel.",
      },
    ],
  },
  returns: {
    title: "Returns & Exchange Policy",
    updated: "Updated December 2026",
    sections: [
      {
        heading: "7-Day Easy Exchange & Return",
        body: "We accept returns or size exchanges within 7 days of delivery for unused, unwashed items in their original packaging with tags intact.",
      },
      {
        heading: "Handcrafted Variations",
        body: "Because our block prints and Kalamkari pieces are handcrafted with natural dyes, slight variations in motif alignment or dye tone are natural hallmarks of authentic artisan work.",
      },
      {
        heading: "Refund Processing",
        body: "Once the returned piece passes quality inspection, prepaid refunds are credited to your original payment method within 5–7 business days.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    updated: "Updated December 2026",
    sections: [
      {
        heading: "Information We Collect",
        body: "We collect your name, mobile number, email address, and delivery address solely to process orders, provide live shipment tracking, and manage your customer account.",
      },
      {
        heading: "Payment Security",
        body: "All online payments are processed via 256-bit SSL encrypted gateways. DUPPATI Cozy Home never stores your card or UPI PIN details.",
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    updated: "Updated December 2026",
    sections: [
      {
        heading: "Use of Website",
        body: "By placing an order on DUPPATI Cozy Home, you agree to provide accurate account and delivery details and comply with applicable Indian e-commerce laws.",
      },
      {
        heading: "Pricing & Availability",
        body: "All prices are listed in Indian Rupees (INR) inclusive of applicable taxes. In the rare event of a stock discrepancy on a small-batch item, our studio will notify you immediately for a full refund or alternative.",
      },
    ],
  },
};

function PolicyContent() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug || "shipping";
  const policy = POLICIES[slug] || POLICIES.shipping;

  const [searchQuery, setSearchQuery] = useState("");
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#F7F1E8] text-[#29251F] pb-16 lg:pb-0">
      <StoreNavbar
        onSelectCategory={(id) => router.push(`/store/collections/${id}`)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenMobileSearch={() => setIsMobileSearchOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <nav className="flex items-center gap-1.5 text-[11px] text-[#736B63] mb-4">
          <Link href="/store" className="hover:text-[#541827]">
            Home
          </Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[#541827] font-medium">{policy.title}</span>
        </nav>

        <div className="bg-white rounded-2xl border border-[#E5DDD0] p-6 sm:p-10 space-y-6">
          <div className="border-b border-[#E5DDD0] pb-4">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C28A42] font-semibold">
              {policy.updated}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#29251F] mt-1">
              {policy.title}
            </h1>
          </div>

          <div className="space-y-5">
            {policy.sections.map((sec) => (
              <div key={sec.heading} className="space-y-1.5">
                <h2 className="font-serif text-xl text-[#541827]">{sec.heading}</h2>
                <p className="text-xs sm:text-sm text-[#4A4037] leading-relaxed">{sec.body}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <StoreFooter />

      <StoreBottomNav
        activeTab="home"
        onHome={() => router.push("/store")}
        onCategories={() => router.push("/store/collections/all")}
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

export default function PolicyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F1E8]" />}>
      <PolicyContent />
    </Suspense>
  );
}
