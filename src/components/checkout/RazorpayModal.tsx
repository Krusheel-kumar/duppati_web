"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  CreditCard,
  Banknote,
  CheckCircle,
  Loader2,
  MapPin,
  ArrowRight,
  Pencil,
  ShieldCheck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import CustomerAuthForm from "@/components/auth/CustomerAuthForm";
import confetti from "canvas-confetti";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on?: (
        event: string,
        cb: (resp: { error?: { description?: string } }) => void
      ) => void;
    };
  }
}

export default function RazorpayModal() {
  const {
    isCheckoutOpen,
    closeCheckout,
    cart,
    total,
    subtotal,
    discount,
    shippingFee,
    appliedCoupon,
    setOrderSuccess,
  } = useCart();
  const { customer } = useAuth();

  const [paymentMode, setPaymentMode] = useState<"online" | "cod">("online");
  const [isEditingAddress, setIsEditingAddress] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRazorpayOpen, setIsRazorpayOpen] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    if (!customer) return;
    setFormData((prev) => ({
      name: customer.name || prev.name,
      phone: customer.phone || prev.phone,
      email:
        customer.email && !customer.email.endsWith("@otp.duppati.in")
          ? customer.email
          : prev.email,
      address: customer.address || prev.address,
      city: customer.city || prev.city,
      state: customer.state || prev.state,
      pincode: customer.pincode || prev.pincode,
    }));
    if (customer.address && customer.city && customer.state && customer.pincode) {
      setIsEditingAddress(false);
    } else {
      setIsEditingAddress(true);
    }
  }, [customer]);

  if (!isCheckoutOpen && !isSuccess) return null;

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim() || !formData.city.trim() || !formData.state.trim() || !formData.pincode.trim()) {
      setIsEditingAddress(true);
      setCheckoutError("Please complete your delivery address details.");
      return;
    }

    setIsProcessing(true);
    setCheckoutError(null);

    const orderPayload = {
      paymentMethod: paymentMode === "cod" ? "COD" : "ONLINE",
      subtotal,
      discount,
      shippingFee,
      total,
      couponCode: appliedCoupon,
      customer: formData,
      items: cart.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        image: item.product.images[0],
        variant: item.selectedColor || "Standard",
        selectedSize: item.selectedSize,
        quantity: item.quantity,
        unitPrice: item.product.price,
      })),
    };

    const completeSuccess = (finalOrderId: string, finalTotal: number) => {
      setOrderId(finalOrderId);
      setIsProcessing(false);
      setIsSuccess(true);

      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
        colors: ["#541827", "#C28A42", "#29251F"],
      });

      setOrderSuccess({
        orderId: finalOrderId,
        items: [...cart],
        amount: finalTotal,
        paymentMethod: paymentMode === "cod" ? "COD" : "ONLINE",
        pincode: formData.pincode,
      });
    };

    try {
      if (paymentMode === "cod") {
        const res = await apiFetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(orderPayload),
        });
        const data = (await res.json()) as {
          order?: { id: string; total: number };
          error?: string;
        };
        if (!res.ok || !data.order?.id) {
          setCheckoutError(data.error || "Unable to place COD order.");
          setIsProcessing(false);
          return;
        }
        completeSuccess(data.order.id, data.order.total ?? total);
        return;
      }

      // Online Payment via Razorpay
      const createRes = await apiFetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: orderPayload.items, couponCode: appliedCoupon }),
      });
      const createData = (await createRes.json()) as {
        razorpayOrderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      };

      if (!createRes.ok || !createData.razorpayOrderId || !createData.keyId) {
        setCheckoutError(
          createData.error ||
            "Online payments are temporarily unavailable. Please use Cash on Delivery."
        );
        setIsProcessing(false);
        return;
      }

      if (!window.Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const existing = document.querySelector<HTMLScriptElement>(
            'script[src*="checkout.razorpay.com"]'
          );
          if (existing) {
            existing.addEventListener("load", () => resolve(), { once: true });
            existing.addEventListener("error", () => reject(new Error("load failed")), {
              once: true,
            });
            setTimeout(() => (window.Razorpay ? resolve() : reject(new Error("timeout"))), 5000);
            return;
          }
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("load failed"));
          document.body.appendChild(script);
        }).catch(() => {});
      }

      if (!window.Razorpay) {
        setCheckoutError("Razorpay Checkout failed to load. Please refresh and try again.");
        setIsProcessing(false);
        return;
      }

      const cleanPhone = String(formData.phone || "").replace(/\D/g, "").slice(-10);

      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency || "INR",
        name: "DUPPATI",
        description: "Handcrafted Home Textiles",
        order_id: createData.razorpayOrderId,
        prefill: {
          name: formData.name || customer?.name || "",
          email: formData.email || customer?.email || "",
          contact: cleanPhone,
        },
        theme: { color: "#541827" },
        modal: {
          ondismiss: () => {
            setIsRazorpayOpen(false);
            setIsProcessing(false);
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setIsRazorpayOpen(false);
          try {
            const verifyRes = await apiFetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...response, orderPayload }),
            });
            const verifyData = (await verifyRes.json()) as {
              order?: { id: string; total: number };
              error?: string;
            };
            if (!verifyRes.ok || !verifyData.order?.id) {
              setCheckoutError(verifyData.error || "Payment verification failed.");
              setIsProcessing(false);
              return;
            }
            completeSuccess(verifyData.order.id, verifyData.order.total ?? total);
          } catch {
            setCheckoutError("Network error while verifying payment. Please check My Orders.");
            setIsProcessing(false);
          }
        },
      });

      rzp.on?.("payment.failed", (resp: { error?: { description?: string } }) => {
        setIsRazorpayOpen(false);
        setCheckoutError(
          resp?.error?.description || "Payment was declined or cancelled. Please try again."
        );
        setIsProcessing(false);
      });

      setIsRazorpayOpen(true);
      rzp.open();
    } catch {
      setCheckoutError("Network error while initiating checkout.");
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setIsRazorpayOpen(false);
    setIsProcessing(false);
    setIsSuccess(false);
    setCheckoutError(null);
    closeCheckout();
  };

  return (
    <AnimatePresence>
      <div
        data-lenis-prevent="true"
        className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#231E19]/55 sm:backdrop-blur-xs transition-opacity ${
          isRazorpayOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 20 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-xl bg-[#FAF6F0] rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden border border-[#E5DDD0] max-h-[92dvh] flex flex-col"
        >
          {/* Mobile Drag Handle */}
          <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-white">
            <span className="w-10 h-1 rounded-full bg-[#D4C9BC]" />
          </div>

          {!customer && !isSuccess ? (
            <div className="p-5 sm:p-7 bg-[#FAF6F0] space-y-4 overflow-y-auto overscroll-contain">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl text-[#29251F]">
                    Sign in to Checkout
                  </h2>
                  <p className="text-xs text-[#736B63] mt-0.5">
                    Verify your mobile number to place your order.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close checkout"
                  className="p-2 rounded-full hover:bg-white text-stone-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <CustomerAuthForm subtitle="Enter your mobile number to continue." />
            </div>
          ) : isSuccess ? (
            <div className="p-6 sm:p-10 text-center flex flex-col items-center bg-white overflow-y-auto overscroll-contain relative">
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close order confirmation"
                className="absolute top-3.5 right-3.5 p-2 rounded-full text-stone-500 hover:bg-[#FAF6F0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-4">
                <CheckCircle className="w-7 h-7" />
              </div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#C28A42] font-semibold">
                {paymentMode === "cod" ? "Order Confirmed • COD" : "Payment Verified"}
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#29251F] mt-1">
                Thank you, {formData.name.split(" ")[0] || "Customer"}
              </h3>
              <p className="text-xs sm:text-sm text-[#736B63] mt-2 max-w-sm leading-relaxed">
                Order <strong className="text-[#29251F] font-mono">#{orderId}</strong> for{" "}
                <strong className="text-[#29251F]">₹{total.toLocaleString("en-IN")}</strong> is
                confirmed and will be dispatched to pincode{" "}
                <strong className="text-[#29251F]">{formData.pincode}</strong>.
              </p>

              <button
                type="button"
                onClick={handleClose}
                className="mt-7 px-8 py-3 rounded-full bg-[#541827] hover:bg-[#41111d] text-white font-semibold text-xs uppercase tracking-[0.16em] transition cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            /* Modern D2C Checkout Screen */
            <div className="flex flex-col flex-1 min-h-0">
              {/* Clean Minimal Header */}
              <div className="bg-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3 border-b border-[#E5DDD0] shrink-0">
                <div>
                  <h2 className="font-serif text-lg sm:text-xl font-medium text-[#29251F] leading-tight">
                    Checkout
                  </h2>
                  <p className="text-[11px] text-[#736B63] mt-0.5">
                    {totalItems} {totalItems === 1 ? "item" : "items"} • ₹
                    {total.toLocaleString("en-IN")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close checkout"
                  className="p-2 rounded-full text-stone-500 hover:text-[#29251F] hover:bg-[#FAF6F0] transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handlePay} className="flex flex-col flex-1 min-h-0">
                <div className="p-4 sm:p-5 flex-1 overflow-y-auto overscroll-contain space-y-4">
                  {checkoutError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                      {checkoutError}
                    </div>
                  )}

                  {/* 1. Delivery Address Card */}
                  <div className="bg-white rounded-2xl border border-[#E5DDD0] p-4 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[#736B63] font-semibold flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#C28A42]" />
                        <span>Delivery Address</span>
                      </span>
                      {!isEditingAddress && (
                        <button
                          type="button"
                          onClick={() => setIsEditingAddress(true)}
                          className="text-xs font-semibold text-[#541827] inline-flex items-center gap-1 hover:underline cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                    </div>

                    {!isEditingAddress ? (
                      <div className="text-xs text-[#4A4037] space-y-0.5 leading-relaxed">
                        <p className="font-semibold text-[#29251F] text-sm">
                          {formData.name} • +91 {formData.phone}
                        </p>
                        <p>{formData.address}</p>
                        <p>
                          {formData.city}, {formData.state} — {formData.pincode}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5 text-xs">
                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-[#736B63] font-semibold mb-1">
                            Full Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Recipient name"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-[#736B63] font-semibold mb-1">
                              Mobile (+91) *
                            </label>
                            <input
                              type="tel"
                              inputMode="numeric"
                              maxLength={10}
                              required
                              value={formData.phone}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  phone: e.target.value.replace(/\D/g, ""),
                                })
                              }
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-[#736B63] font-semibold mb-1">
                              Pincode *
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              required
                              value={formData.pincode}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  pincode: e.target.value.replace(/\D/g, ""),
                                })
                              }
                              placeholder="6-digit pincode"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-[#736B63] font-semibold mb-1">
                            House / Street Address *
                          </label>
                          <input
                            type="text"
                            required
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            placeholder="House no., street, landmark"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-[#736B63] font-semibold mb-1">
                              City *
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.city}
                              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] uppercase tracking-wider text-[#736B63] font-semibold mb-1">
                              State *
                            </label>
                            <input
                              type="text"
                              required
                              value={formData.state}
                              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 2. Payment Method Selector (Clean 2-Option D2C Standard) */}
                  <div className="bg-white rounded-2xl border border-[#E5DDD0] p-4 space-y-2.5 shadow-2xs">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#736B63] font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#C28A42]" />
                      <span>Payment Method</span>
                    </span>

                    <div className="grid grid-cols-1 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaymentMode("online")}
                        className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition cursor-pointer ${
                          paymentMode === "online"
                            ? "border-[#541827] bg-[#FAF6F0]/70 ring-1 ring-[#541827]/20"
                            : "border-[#E5DDD0] bg-white hover:bg-[#FAF6F0]/40"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center ${
                              paymentMode === "online"
                                ? "bg-[#541827] text-white"
                                : "bg-[#FAF6F0] text-[#541827]"
                            }`}
                          >
                            <CreditCard className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-[#29251F]">
                              Pay Online (UPI / Cards / Netbanking)
                            </p>
                            <p className="text-[11px] text-[#736B63]">
                              Instant confirmation via Razorpay
                            </p>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            paymentMode === "online" ? "border-[#541827]" : "border-[#D4C9BC]"
                          }`}
                        >
                          {paymentMode === "online" && (
                            <span className="w-2 h-2 rounded-full bg-[#541827]" />
                          )}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMode("cod")}
                        className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition cursor-pointer ${
                          paymentMode === "cod"
                            ? "border-[#541827] bg-[#FAF6F0]/70 ring-1 ring-[#541827]/20"
                            : "border-[#E5DDD0] bg-white hover:bg-[#FAF6F0]/40"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center ${
                              paymentMode === "cod"
                                ? "bg-[#541827] text-white"
                                : "bg-[#FAF6F0] text-[#541827]"
                            }`}
                          >
                            <Banknote className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-[#29251F]">
                              Cash on Delivery (COD)
                            </p>
                            <p className="text-[11px] text-[#736B63]">
                              Pay with cash or UPI at doorstep
                            </p>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            paymentMode === "cod" ? "border-[#541827]" : "border-[#D4C9BC]"
                          }`}
                        >
                          {paymentMode === "cod" && (
                            <span className="w-2 h-2 rounded-full bg-[#541827]" />
                          )}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* 3. Compact Bill Summary */}
                  <div className="bg-white rounded-2xl border border-[#E5DDD0] p-4 space-y-1.5 text-xs shadow-2xs">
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
                    <div className="flex justify-between text-sm font-bold text-[#29251F] pt-2 border-t border-[#E5DDD0]">
                      <span>Total Payable</span>
                      <span>₹{total.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>

                {/* Sticky Checkout Footer */}
                <div className="px-4 sm:px-6 py-3.5 border-t border-[#E5DDD0] bg-white flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-4 py-3 rounded-full border border-[#E5DDD0] text-xs font-semibold text-[#4A4037] hover:bg-[#FAF6F0] transition cursor-pointer"
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="flex-1 py-3.5 rounded-full bg-[#541827] hover:bg-[#41111d] text-white font-semibold text-xs uppercase tracking-[0.16em] flex items-center justify-center gap-2 shadow-sm transition disabled:opacity-60 cursor-pointer active:scale-[0.99]"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {paymentMode === "cod"
                            ? `Place Order • ₹${total.toLocaleString("en-IN")}`
                            : `Pay ₹${total.toLocaleString("en-IN")}`}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
