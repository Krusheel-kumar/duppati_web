"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  User,
  Package,
  Heart,
  LogOut,
  RefreshCw,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import CustomerAuthForm from "@/components/auth/CustomerAuthForm";
import type { OrderRecord, OrderStatus } from "@/lib/orderRepo";

interface AccountDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CUSTOMER_STATUS_LABEL: Record<OrderStatus, { label: string; style: string }> = {
  NEW: { label: "Order Placed", style: "bg-amber-50 text-amber-800 border-amber-200" },
  ACCEPTED: { label: "Accepted by Studio", style: "bg-blue-50 text-blue-800 border-blue-200" },
  PACKED: { label: "Packed & Ready", style: "bg-indigo-50 text-indigo-800 border-indigo-200" },
  SHIPPED: { label: "Shipped", style: "bg-purple-50 text-purple-800 border-purple-200" },
  DELIVERED: { label: "Delivered", style: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  CANCELLED: { label: "Cancelled", style: "bg-rose-50 text-rose-700 border-rose-200" },
};

export default function AccountDrawer({ isOpen, onClose }: AccountDrawerProps) {
  const { wishlist } = useCart();
  const { customer, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"orders" | "profile" | "saved">("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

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
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#231E19]/45 backdrop-blur-xs"
          />

          {/* Responsive Drawer */}
          <div className="fixed inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 flex max-w-full sm:pl-10">
            <motion.div
              initial={{ y: "100%", x: 0 }}
              animate={{ y: 0, x: 0 }}
              exit={{ y: "100%", x: 0 }}
              transition={{ type: "spring", damping: 30, stiffness: 280 }}
              className="w-full sm:w-screen sm:max-w-md max-h-[88dvh] sm:max-h-full rounded-t-2xl sm:rounded-none bg-[#FAF6F0] shadow-2xl flex flex-col border-t sm:border-t-0 sm:border-l border-[#E5DDD0]"
            >
              {/* Mobile Drag Handle */}
              <div className="sm:hidden flex justify-center pt-2.5 pb-1">
                <span className="w-10 h-1 rounded-full bg-[#D4C9BC]" />
              </div>

              {/* Header */}
              <div className="px-5 sm:px-6 py-4 border-b border-[#E5DDD0] bg-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#541827]/10 text-[#541827] flex items-center justify-center">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-medium text-[#29251F] leading-none">
                      {customer ? customer.name : "Your Account"}
                    </h2>
                    <p className="text-[11px] text-[#736B63] mt-0.5">
                      {customer ? `+91 ${customer.phone} • ${customer.email}` : "Sign in or register"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close account drawer"
                  className="p-2 rounded-full text-stone-500 hover:text-[#29251F] hover:bg-stone-100 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Content */}
              {!customer ? (
                <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                  <CustomerAuthForm
                    subtitle="Sign in or create an account to place orders, track deliveries, and save addresses."
                    onSuccess={() => {
                      setActiveTab("orders");
                      loadCustomerOrders();
                    }}
                  />
                </div>
              ) : (
                <>
                  {/* Tabs */}
                  <div className="px-5 sm:px-6 pt-3 bg-white border-b border-[#E5DDD0] flex gap-5">
                    {[
                      { id: "orders", label: `Orders (${orders.length})`, icon: Package },
                      { id: "profile", label: "Profile", icon: User },
                      { id: "saved", label: `Saved (${wishlist.length})`, icon: Heart },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id as "orders" | "profile" | "saved")}
                          className={`pb-3 text-xs font-medium flex items-center gap-1.5 border-b-2 transition cursor-pointer ${
                            active
                              ? "border-[#541827] text-[#541827]"
                              : "border-transparent text-[#736B63] hover:text-[#29251F]"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                    {activeTab === "orders" && (
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-[#736B63] font-semibold">
                            My Orders
                          </p>
                          <button
                            type="button"
                            onClick={loadCustomerOrders}
                            className="text-[11px] text-[#541827] font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RefreshCw
                              className={`w-3 h-3 ${loadingOrders ? "animate-spin" : ""}`}
                            />
                            <span>Refresh</span>
                          </button>
                        </div>

                        {orders.length === 0 ? (
                          <div className="py-10 text-center bg-white rounded-xl border border-[#E5DDD0] px-6">
                            <Package className="w-9 h-9 text-[#C28A42] mx-auto mb-3 opacity-80" />
                            <h3 className="font-serif text-lg text-[#29251F]">No orders yet</h3>
                            <p className="text-xs text-[#736B63] mt-1 leading-relaxed">
                              Your orders will appear here with live studio acceptance &amp; shipping
                              updates.
                            </p>
                          </div>
                        ) : (
                          orders.map((order) => {
                            const statusInfo = CUSTOMER_STATUS_LABEL[order.status];
                            return (
                              <div
                                key={order.id}
                                className="bg-white rounded-xl border border-[#E5DDD0] p-4 space-y-3 shadow-2xs"
                              >
                                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E5DDD0]">
                                  <div>
                                    <span className="font-mono text-xs font-bold text-[#541827]">
                                      {order.id}
                                    </span>
                                    <p className="text-[10px] text-[#736B63]">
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

                                <div className="space-y-2">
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

                                <div className="pt-2 border-t border-[#E5DDD0] flex items-center justify-between text-xs">
                                  <span className="text-[#736B63] inline-flex items-center gap-1">
                                    <Truck className="w-3.5 h-3.5 text-[#C28A42]" />
                                    {order.awbCode ? `AWB: ${order.awbCode}` : order.paymentMethod}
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

                    {activeTab === "profile" && (
                      <div className="bg-white rounded-xl border border-[#E5DDD0] p-5 space-y-4">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#736B63] font-semibold">
                            Registered Customer
                          </p>
                          <p className="font-serif text-xl text-[#29251F] mt-1">{customer.name}</p>
                          <p className="text-xs text-[#4A4037] mt-0.5">+91 {customer.phone}</p>
                          <p className="text-xs text-[#736B63]">{customer.email}</p>
                        </div>

                        {customer.address && (
                          <div className="pt-3 border-t border-[#E5DDD0] text-xs text-[#4A4037]">
                            <p className="text-[10px] uppercase tracking-wider text-[#736B63] font-semibold mb-1">
                              Saved Delivery Address
                            </p>
                            <p>
                              {customer.address}, {customer.city}, {customer.state} —{" "}
                              {customer.pincode}
                            </p>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={async () => {
                            await logout();
                            setOrders([]);
                          }}
                          className="w-full py-2.5 rounded-full border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    )}

                    {activeTab === "saved" && (
                      <div className="py-10 text-center bg-white rounded-xl border border-[#E5DDD0] px-6">
                        <Heart className="w-9 h-9 text-[#541827] mx-auto mb-3 opacity-80" />
                        <h3 className="font-serif text-lg text-[#29251F]">
                          {wishlist.length > 0
                            ? `${wishlist.length} saved creation${wishlist.length > 1 ? "s" : ""}`
                            : "Your saved list is empty"}
                        </h3>
                        <p className="text-xs text-[#736B63] mt-1 leading-relaxed">
                          Tap the heart icon on any bed sheet, mal dohar, or kalamkari piece to
                          save it here.
                        </p>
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
