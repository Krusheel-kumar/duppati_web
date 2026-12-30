"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Tag,
  ChevronRight,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function CartDrawer() {
  const {
    isCartOpen,
    closeCart,
    cart,
    removeFromCart,
    updateQuantity,
    cartCount,
    subtotal,
    discount,
    shippingFee,
    total,
    appliedCoupon,
    couponError,
    applyCoupon,
    removeCoupon,
    openCheckout,
  } = useCart();

  const [showCouponInput, setShowCouponInput] = useState(false);
  const [inputCoupon, setInputCoupon] = useState("");

  if (!isCartOpen) return null;

  return (
    <AnimatePresence>
      <div data-lenis-prevent="true" className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCart}
          className="absolute inset-0 bg-[#231E19]/45 sm:backdrop-blur-xs"
        />

        <div className="fixed inset-x-0 bottom-0 sm:inset-y-0 sm:left-auto sm:right-0 max-w-full flex sm:pl-10">
          <motion.div
            initial={{ y: "100%", x: 0 }}
            animate={{ y: 0, x: 0 }}
            exit={{ y: "100%", x: 0 }}
            transition={{ type: "spring", damping: 32, stiffness: 300 }}
            className="w-full sm:w-screen sm:max-w-md max-h-[92dvh] sm:max-h-full rounded-t-2xl sm:rounded-none bg-[#FAF6F0] shadow-2xl flex flex-col border-t sm:border-t-0 sm:border-l border-[#E5DDD0]"
          >
            {/* Mobile Drag Handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-white rounded-t-2xl">
              <span className="w-10 h-1 rounded-full bg-[#D4C9BC]" />
            </div>

            {/* Clean Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#E5DDD0] bg-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#541827]" />
                <h2 className="font-serif text-lg sm:text-xl font-medium text-[#29251F]">
                  Shopping Bag{" "}
                  <span className="text-sm font-sans text-[#736B63] font-normal">
                    ({cartCount})
                  </span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="p-2 rounded-full text-stone-500 hover:text-[#29251F] hover:bg-[#FAF6F0] transition cursor-pointer"
                aria-label="Close Bag"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Cart Items + Coupon + Bill Summary */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-3.5">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-14">
                  <div className="w-14 h-14 rounded-full bg-white border border-[#E5DDD0] flex items-center justify-center text-stone-400 mb-3">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif text-lg text-[#29251F] mb-1">
                    Your bag is empty
                  </h3>
                  <p className="text-xs text-[#736B63] max-w-xs mb-5 font-light">
                    Add handblock bedsheets, mal dohars, or home accents to get started.
                  </p>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="px-6 py-2.5 rounded-full bg-[#541827] text-white text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#41111d] transition cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <>
                  {/* Items Card */}
                  <div className="bg-white rounded-2xl border border-[#E5DDD0] divide-y divide-[#E5DDD0] overflow-hidden shadow-2xs">
                    {cart.map((item) => (
                      <div
                        key={`${item.product.id}-${item.selectedColor}`}
                        className="p-3.5 flex gap-3.5"
                      >
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-16 h-20 object-cover rounded-xl bg-[#EFE5D7] border border-[#E5DDD0] shrink-0"
                        />

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h4 className="font-serif text-sm font-medium text-[#29251F] line-clamp-1">
                                {item.product.name}
                              </h4>
                              <button
                                type="button"
                                onClick={() =>
                                  removeFromCart(item.product.id, item.selectedColor)
                                }
                                className="text-stone-400 hover:text-rose-600 transition p-0.5 cursor-pointer shrink-0"
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-[11px] text-[#736B63] mt-0.5 truncate">
                              {item.selectedColor}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-2.5">
                            {/* Pill Quantity Stepper */}
                            <div className="inline-flex items-center border border-[#E5DDD0] rounded-full bg-[#FAF6F0]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    item.quantity - 1,
                                    item.selectedColor
                                  )
                                }
                                aria-label="Decrease quantity"
                                className="px-2.5 py-1 text-stone-600 hover:text-[#541827] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-1.5 text-xs font-semibold text-[#29251F]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    item.quantity + 1,
                                    item.selectedColor
                                  )
                                }
                                aria-label="Increase quantity"
                                className="px-2.5 py-1 text-stone-600 hover:text-[#541827] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="text-sm font-bold text-[#29251F]">
                              ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Industry-Standard Collapsible Apply Coupon Row */}
                  <div className="bg-white rounded-2xl border border-[#E5DDD0] overflow-hidden shadow-2xs">
                    {appliedCoupon ? (
                      <div className="px-4 py-3 flex items-center justify-between text-xs bg-emerald-50/70">
                        <div className="flex items-center gap-2 text-emerald-800 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>
                            <strong>{appliedCoupon}</strong> applied • Saved ₹
                            {discount.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={removeCoupon}
                          className="text-rose-600 font-semibold hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : !showCouponInput ? (
                      <button
                        type="button"
                        onClick={() => setShowCouponInput(true)}
                        className="w-full px-4 py-3 flex items-center justify-between text-xs hover:bg-[#FAF6F0]/60 transition cursor-pointer"
                      >
                        <span className="flex items-center gap-2.5 font-medium text-[#29251F]">
                          <Tag className="w-4 h-4 text-[#C28A42]" />
                          <span>Apply Coupon</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#736B63]" />
                      </button>
                    ) : (
                      <div className="p-3.5 space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={inputCoupon}
                            onChange={(e) => setInputCoupon(e.target.value.toUpperCase())}
                            placeholder="Enter coupon code"
                            className="flex-1 px-3 py-2 text-xs rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] uppercase placeholder:normal-case focus:outline-none focus:border-[#541827]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (inputCoupon.trim()) applyCoupon(inputCoupon.trim());
                            }}
                            className="px-4 py-2 rounded-xl bg-[#541827] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#41111d] transition cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                        {couponError && (
                          <p className="text-[11px] text-rose-600 font-medium">{couponError}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Clean Bill Details Card */}
                  <div className="bg-white rounded-2xl border border-[#E5DDD0] p-4 space-y-2 text-xs shadow-2xs">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#736B63] font-semibold pb-1">
                      Bill Details
                    </p>
                    <div className="flex justify-between text-[#4A4037]">
                      <span>Item Total</span>
                      <span>₹{subtotal.toLocaleString("en-IN")}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium">
                        <span>Coupon Discount</span>
                        <span>-₹{discount.toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#4A4037]">
                      <span>Delivery Fee</span>
                      <span className={shippingFee === 0 ? "text-emerald-700 font-semibold" : ""}>
                        {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-[#29251F] pt-2.5 border-t border-[#E5DDD0]">
                      <span>To Pay</span>
                      <span>₹{total.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Sticky Checkout Footer */}
            {cart.length > 0 && (
              <div className="p-4 sm:p-5 bg-white border-t border-[#E5DDD0] shrink-0">
                <button
                  type="button"
                  onClick={openCheckout}
                  className="w-full py-3.5 rounded-full bg-[#541827] hover:bg-[#41111d] text-white font-semibold text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition shadow-sm cursor-pointer active:scale-[0.99]"
                >
                  <span>Proceed to Checkout • ₹{total.toLocaleString("en-IN")}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
