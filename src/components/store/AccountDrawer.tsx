"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  User,
  Package,
  Heart,
  LogOut,
  RefreshCw,
  Truck,
  ShoppingBag,
  MapPin,
  ShieldCheck,
  ArrowUpRight,
  Trash2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useStoreCatalog } from "@/hooks/useStoreCatalog";
import { apiFetch } from "@/lib/api";
import CustomerAuthForm from "@/components/auth/CustomerAuthForm";
import type { OrderRecord, OrderStatus } from "@/lib/orderRepo";

interface AccountDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CUSTOMER_STATUS_LABEL: Record<OrderStatus, { label: string; style: string; step: number }> = {
  NEW: { label: "Order Placed", style: "bg-amber-50 text-amber-800 border-amber-200", step: 1 },
  ACCEPTED: { label: "Studio Accepted", style: "bg-blue-50 text-blue-800 border-blue-200", step: 2 },
  PACKED: { label: "Packed", style: "bg-indigo-50 text-indigo-800 border-indigo-200", step: 3 },
  SHIPPED: { label: "Shipped", style: "bg-purple-50 text-purple-800 border-purple-200", step: 4 },
  DELIVERED: { label: "Delivered", style: "bg-emerald-50 text-emerald-800 border-emerald-200", step: 5 },
  CANCELLED: { label: "Cancelled", style: "bg-rose-50 text-rose-700 border-rose-200", step: 0 },
};

const ORDER_STEPS = ["Placed", "Accepted", "Packed", "Shipped", "Delivered"];

function formatDisplayEmail(email?: string): string | null {
  if (!email) return null;
  if (email.endsWith("@otp.duppati.in")) return null;
  return email;
}

function getInitials(name?: string): string {
  if (!name) return "D";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AccountDrawer({ isOpen, onClose }: AccountDrawerProps) {
  const { wishlist, toggleWishlist, addToCart, openCart } = useCart();
  const { customer, logout } = useAuth();
  const { products } = useStoreCatalog();
  const [activeTab, setActiveTab] = useState<"orders" | "saved" | "profile">("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const savedProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  const displayEmail = formatDisplayEmail(customer?.email);

  const loadCustomerOrders = useCallback(async () => {
    if (!customer) {
      setOrders([]);
      return;
    }
    setLoadingOrders(true);
    try {
      const res = await apiFetch("/api/orders", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { orders?: OrderRecord[] };
        if (Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoadingOrders(false);
    }
  }, [customer]);

  useEffect(() => {
    if (isOpen && customer) {
      loadCustomerOrders();
    }
  }, [isOpen, customer, loadCustomerOrders]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div data-lenis-prevent="true" className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#231E19]/45 sm:backdrop-blur-xs"
          />

          {/* Responsive Drawer */}
          <div className="fixed inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 flex max-w-full sm:pl-10">
            <motion.div
              initial={{ y: "100%", x: 0 }}
              animate={{ y: 0, x: 0 }}
              exit={{ y: "100%", x: 0 }}
              transition={{ type: "spring", damping: 32, stiffness: 300 }}
              className="w-full sm:w-screen sm:max-w-md max-h-[90dvh] sm:max-h-full rounded-t-2xl sm:rounded-none bg-[#FAF6F0] shadow-2xl flex flex-col border-t sm:border-t-0 sm:border-l border-[#E5DDD0]"
            >
              {/* Mobile Drag Handle */}
              <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-white rounded-t-2xl">
                <span className="w-10 h-1 rounded-full bg-[#D4C9BC]" />
              </div>

              {/* Minimal Editorial Header */}
              <div className="px-5 sm:px-6 py-4 border-b border-[#E5DDD0] bg-white flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#541827] text-white flex items-center justify-center font-serif text-sm font-semibold tracking-wider shrink-0 shadow-2xs">
                    {customer ? getInitials(customer.name) : <User className="w-4 h-4" />}
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-serif text-lg sm:text-xl font-medium text-[#29251F] leading-tight truncate">
                      {customer ? customer.name : "Your Account"}
                    </h2>
                    <p className="text-[11px] text-[#736B63] mt-0.5 truncate">
                      {customer
                        ? `+91 ${customer.phone}${displayEmail ? ` • ${displayEmail}` : ""}`
                        : "WhatsApp / SMS OTP Sign In"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close account drawer"
                  className="p-2 rounded-full text-stone-500 hover:text-[#29251F] hover:bg-[#FAF6F0] transition cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Unauthenticated View */}
              {!customer ? (
                <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5">
                  <CustomerAuthForm
                    subtitle="Sign in with your mobile number to track orders, save favourites, and enjoy faster checkout."
                    onSuccess={() => {
                      setActiveTab("orders");
                      loadCustomerOrders();
                    }}
                  />

                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    {[
                      { label: "Live Tracking", icon: Truck },
                      { label: "Saved Pieces", icon: Heart },
                      { label: "Secure Pay", icon: ShieldCheck },
                    ].map((perk) => {
                      const Icon = perk.icon;
                      return (
                        <div
                          key={perk.label}
                          className="bg-white/80 border border-[#E5DDD0] rounded-xl p-3 text-center space-y-1.5"
                        >
                          <Icon className="w-4 h-4 text-[#C28A42] mx-auto" />
                          <p className="text-[10px] font-medium text-[#4A4037] tracking-wide">
                            {perk.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <>
                  {/* Minimal Segmented Tabs */}
                  <div className="px-5 sm:px-6 pt-3 bg-white border-b border-[#E5DDD0] flex gap-6 shrink-0">
                    {[
                      { id: "orders", label: "Orders", count: orders.length, icon: Package },
                      { id: "saved", label: "Saved", count: savedProducts.length, icon: Heart },
                      { id: "profile", label: "Profile", count: null, icon: User },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setActiveTab(tab.id as "orders" | "saved" | "profile")}
                          className={`pb-3 text-xs font-medium flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                            active
                              ? "border-[#541827] text-[#541827]"
                              : "border-transparent text-[#736B63] hover:text-[#29251F]"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{tab.label}</span>
                          {tab.count !== null && (
                            <span
                              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                                active
                                  ? "bg-[#541827]/10 text-[#541827] font-semibold"
                                  : "bg-[#FAF6F0] text-[#736B63]"
                              }`}
                            >
                              {tab.count}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Scrollable Tab Content */}
                  <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4">
                    {/* ORDERS TAB */}
                    {activeTab === "orders" && (
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-[#736B63] font-semibold">
                            Order History
                          </p>
                          <button
                            type="button"
                            onClick={loadCustomerOrders}
                            className="text-[11px] text-[#541827] font-medium inline-flex items-center gap-1 cursor-pointer hover:underline"
                          >
                            <RefreshCw
                              className={`w-3 h-3 ${loadingOrders ? "animate-spin" : ""}`}
                            />
                            <span>Refresh</span>
                          </button>
                        </div>

                        {orders.length === 0 ? (
                          <div className="py-12 text-center bg-white rounded-2xl border border-[#E5DDD0] px-6 space-y-3">
                            <div className="w-12 h-12 rounded-full bg-[#FAF6F0] border border-[#E5DDD0] flex items-center justify-center mx-auto">
                              <Package className="w-5 h-5 text-[#C28A42]" />
                            </div>
                            <div>
                              <h3 className="font-serif text-lg text-[#29251F]">No orders yet</h3>
                              <p className="text-xs text-[#736B63] mt-1 leading-relaxed">
                                Your handcrafted orders will appear here with live studio acceptance
                                and shipping updates.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={onClose}
                              className="px-5 py-2 rounded-full bg-[#541827] text-white text-[11px] uppercase tracking-[0.16em] font-semibold cursor-pointer hover:bg-[#41111d] transition"
                            >
                              Explore Collections
                            </button>
                          </div>
                        ) : (
                          orders.map((order) => {
                            const statusInfo = CUSTOMER_STATUS_LABEL[order.status];
                            return (
                              <div
                                key={order.id}
                                className="bg-white rounded-2xl border border-[#E5DDD0] p-4 space-y-3.5 shadow-2xs"
                              >
                                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#E5DDD0]">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-mono text-xs font-bold text-[#541827]">
                                        {order.id}
                                      </span>
                                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FAF6F0] border border-[#E5DDD0] text-[#736B63] font-medium">
                                        {order.paymentMethod}
                                      </span>
                                    </div>
                                    <p className="text-[10px] text-[#736B63] mt-0.5">
                                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      })}
                                    </p>
                                  </div>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${statusInfo.style}`}
                                  >
                                    {statusInfo.label}
                                  </span>
                                </div>

                                {/* Minimal Progress Stepper */}
                                {order.status !== "CANCELLED" && (
                                  <div className="space-y-1.5">
                                    <div className="grid grid-cols-5 gap-1">
                                      {ORDER_STEPS.map((label, idx) => {
                                        const active = idx + 1 <= statusInfo.step;
                                        return (
                                          <div key={label} className="space-y-1">
                                            <div
                                              className={`h-1 rounded-full transition-colors ${
                                                active ? "bg-[#541827]" : "bg-[#E5DDD0]"
                                              }`}
                                            />
                                            <p
                                              className={`text-[9px] text-center truncate ${
                                                active
                                                  ? "text-[#541827] font-semibold"
                                                  : "text-[#A89C8E]"
                                              }`}
                                            >
                                              {label}
                                            </p>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                <div className="space-y-2.5">
                                  {order.items.map((item, idx) => (
                                    <div
                                      key={item.productId + idx}
                                      className="flex items-center gap-3"
                                    >
                                      <div className="relative w-14 h-16 rounded-lg overflow-hidden bg-[#EFE5D7] border border-[#E5DDD0] shrink-0">
                                        <Image
                                          src={item.image}
                                          alt={item.name}
                                          fill
                                          sizes="56px"
                                          className="object-cover"
                                        />
                                      </div>
                                      <div className="min-w-0 flex-1">
                                        <p className="font-serif text-sm text-[#29251F] truncate">
                                          {item.name}
                                        </p>
                                        <p className="text-[11px] text-[#736B63] truncate">
                                          {item.variant} • Qty: {item.quantity}
                                        </p>
                                        <p className="text-xs font-semibold text-[#541827] mt-0.5">
                                          ₹
                                          {(item.unitPrice * item.quantity).toLocaleString("en-IN")}
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                <div className="pt-2.5 border-t border-[#E5DDD0] flex items-center justify-between text-xs">
                                  <span className="text-[#736B63] inline-flex items-center gap-1.5">
                                    <Truck className="w-3.5 h-3.5 text-[#C28A42]" />
                                    {order.awbCode ? `AWB: ${order.awbCode}` : "Jaipur Dispatch"}
                                  </span>
                                  <span className="font-bold text-[#29251F]">
                                    Total: ₹{order.total.toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}

                    {/* SAVED / WISHLIST TAB */}
                    {activeTab === "saved" && (
                      <div className="space-y-3">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#736B63] font-semibold">
                          Saved Creations ({savedProducts.length})
                        </p>

                        {savedProducts.length === 0 ? (
                          <div className="py-12 text-center bg-white rounded-2xl border border-[#E5DDD0] px-6 space-y-3">
                            <div className="w-12 h-12 rounded-full bg-[#FAF6F0] border border-[#E5DDD0] flex items-center justify-center mx-auto">
                              <Heart className="w-5 h-5 text-[#541827]" />
                            </div>
                            <div>
                              <h3 className="font-serif text-lg text-[#29251F]">
                                Your saved list is empty
                              </h3>
                              <p className="text-xs text-[#736B63] mt-1 leading-relaxed">
                                Tap the heart icon on any bed sheet, mal dohar, or kalamkari piece
                                to save it here.
                              </p>
                            </div>
                          </div>
                        ) : (
                          savedProducts.map((product) => (
                            <div
                              key={product.id}
                              className="bg-white rounded-2xl border border-[#E5DDD0] p-3 flex gap-3 items-center shadow-2xs"
                            >
                              <Link
                                href={`/store/products/${product.id}`}
                                onClick={onClose}
                                className="relative w-16 h-20 rounded-xl overflow-hidden bg-[#EFE5D7] border border-[#E5DDD0] shrink-0"
                              >
                                <Image
                                  src={product.images[0]}
                                  alt={product.name}
                                  fill
                                  sizes="64px"
                                  className="object-cover"
                                />
                              </Link>
                              <div className="min-w-0 flex-1 space-y-1">
                                <Link
                                  href={`/store/products/${product.id}`}
                                  onClick={onClose}
                                  className="font-serif text-sm text-[#29251F] hover:text-[#541827] truncate block"
                                >
                                  {product.name}
                                </Link>
                                <p className="text-[10px] uppercase tracking-wider text-[#C28A42] font-semibold truncate">
                                  {product.craft}
                                </p>
                                <p className="text-xs font-bold text-[#29251F]">
                                  ₹{product.price.toLocaleString("en-IN")}
                                </p>
                              </div>
                              <div className="flex flex-col gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    addToCart(
                                      product,
                                      product.colors[0]?.name || "Standard",
                                      1
                                    );
                                    onClose();
                                    openCart();
                                  }}
                                  className="px-3 py-1.5 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-[10px] font-semibold uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <ShoppingBag className="w-3 h-3" />
                                  <span>Add</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleWishlist(product.id)}
                                  aria-label="Remove from saved"
                                  className="px-3 py-1 rounded-full border border-[#E5DDD0] text-[#736B63] hover:text-rose-700 hover:border-rose-200 text-[10px] inline-flex items-center justify-center gap-1 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Remove</span>
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {/* PROFILE TAB */}
                    {activeTab === "profile" && (
                      <div className="space-y-3.5">
                        <div className="bg-white rounded-2xl border border-[#E5DDD0] p-5 space-y-4">
                          <div className="flex items-center gap-3.5">
                            <div className="w-12 h-12 rounded-full bg-[#541827]/10 text-[#541827] flex items-center justify-center font-serif text-lg font-semibold">
                              {getInitials(customer.name)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] uppercase tracking-[0.18em] text-[#C28A42] font-semibold">
                                Verified Member
                              </p>
                              <p className="font-serif text-xl text-[#29251F] truncate">
                                {customer.name}
                              </p>
                              <p className="text-xs text-[#4A4037]">+91 {customer.phone}</p>
                              {displayEmail && (
                                <p className="text-xs text-[#736B63] truncate">{displayEmail}</p>
                              )}
                            </div>
                          </div>

                          <div className="pt-3.5 border-t border-[#E5DDD0] space-y-1.5">
                            <p className="text-[10px] uppercase tracking-[0.18em] text-[#736B63] font-semibold flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#C28A42]" />
                              <span>Saved Delivery Address</span>
                            </p>
                            {customer.address ? (
                              <p className="text-xs text-[#4A4037] leading-relaxed">
                                {customer.address}, {customer.city}, {customer.state} —{" "}
                                {customer.pincode}
                              </p>
                            ) : (
                              <p className="text-xs text-[#736B63]">
                                Your delivery address will be saved automatically on your first
                                order.
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Quick Store Links */}
                        <div className="bg-white rounded-2xl border border-[#E5DDD0] divide-y divide-[#E5DDD0] overflow-hidden">
                          {[
                            { label: "Shipping & Delivery Policy", href: "/store/policies/shipping" },
                            { label: "Returns & Exchanges", href: "/store/policies/returns" },
                            { label: "Fabric Care Guide", href: "/store/policies/care" },
                          ].map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={onClose}
                              className="px-4 py-3 text-xs font-medium text-[#29251F] hover:bg-[#FAF6F0] flex items-center justify-between transition"
                            >
                              <span>{item.label}</span>
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#736B63]" />
                            </Link>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={async () => {
                            await logout();
                            setOrders([]);
                          }}
                          className="w-full py-3 rounded-full border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
