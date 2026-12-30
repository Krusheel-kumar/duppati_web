"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ShieldCheck,
  CreditCard,
  QrCode,
  Smartphone,
  Truck,
  CheckCircle,
  Loader2,
  Lock,
  ArrowRight,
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
    setOrderSuccess,
  } = useCart();
  const { customer } = useAuth();

  const [method, setMethod] = useState<"upi" | "card" | "netbanking" | "cod">("upi");
  const [upiOption, setUpiOption] = useState<"gpay" | "phonepe" | "paytm" | "custom">("gpay");
  const [customUpi, setCustomUpi] = useState("");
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
  const [awbCode, setAwbCode] = useState("");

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
  }, [customer]);

  if (!isCheckoutOpen && !isSuccess) return null;

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setCheckoutError(null);

    const orderPayload = {
      paymentMethod: method.toUpperCase(),
      subtotal,
      discount,
      shippingFee,
      total,
      customer: formData,
      items: cart.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        image: item.product.images[0],
        variant: item.selectedColor || "Standard",
        quantity: item.quantity,
        unitPrice: item.product.price,
      })),
    };

    const completeSuccess = (finalOrderId: string, finalTotal: number) => {
      setOrderId(finalOrderId);
      setAwbCode("Pending Acceptance");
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
        paymentMethod: method.toUpperCase(),
        pincode: formData.pincode,
      });
    };

    try {
      // Cash on Delivery places order directly
      if (method === "cod") {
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

      // Prepaid (UPI / Card / Netbanking) -> Real Razorpay Order + Checkout SDK
      const createRes = await apiFetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: orderPayload.items, discount }),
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
            "Online payments are not configured yet. Please use Cash on Delivery (COD) for preview testing."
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
        name: "DUPPATI Cozy Home",
        description: "Handcrafted Indian Home Textiles",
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
        className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 sm:backdrop-blur-xs transition-opacity ${
          isRazorpayOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 20 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-white rounded-t-2xl sm:rounded-md shadow-2xl overflow-hidden border border-[#E5DDD0] max-h-[92dvh] flex flex-col"
        >
          {!customer && !isSuccess ? (
            <div className="p-5 sm:p-8 bg-[#FAF6F0] space-y-4 overflow-y-auto overscroll-contain">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#C28A42]">
                    Step 1 of 2 • Account Required
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl text-[#29251F]">
                    Sign in or Register to Place Order
                  </h2>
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
              <CustomerAuthForm
                subtitle="Customer registration is required so you can track your order and receive studio updates."
              />
            </div>
          ) : isSuccess ? (
            /* Success confirmation */
            <div className="p-6 sm:p-12 text-center flex flex-col items-center overflow-y-auto overscroll-contain relative">
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close order confirmation"
                className="absolute top-3 right-3 p-2 rounded-full text-stone-500 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="w-14 h-14 rounded-full bg-[#FAF6F0] border border-[#C28A42] flex items-center justify-center text-[#541827] mb-4">
                <CheckCircle className="w-8 h-8" />
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C28A42] bg-[#FAF6F0] px-3 py-1 rounded-sm border border-[#E5DDD0]">
                Payment Verified via Razorpay
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#29251F] mt-3">
                Order Confirmed
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 mt-2 max-w-md font-light">
                Your order <strong className="text-[#29251F] font-mono">#{orderId}</strong> for{" "}
                <strong className="text-[#29251F]">₹{total.toLocaleString("en-IN")}</strong> has
                been placed. A tracking link will be sent via SMS & WhatsApp.
              </p>

              {/* Shiprocket Delivery tracking badge */}
              <div className="w-full mt-6 p-4 rounded-sm bg-[#FAF6F0] border border-[#E5DDD0] text-left text-xs text-stone-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-sm bg-white border border-[#E5DDD0] flex items-center justify-center text-[#541827]">
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium text-[#29251F]">Shiprocket Express Logistics</p>
                    <p className="text-[11px] text-stone-500 font-light">
                      Dispatched from Jaipur Craft Center to Pincode {formData.pincode}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[#541827] font-semibold bg-white px-2.5 py-1 rounded-sm border border-[#E5DDD0] text-[11px]">
                  AWB: {awbCode || "SR729481029"}
                </span>
              </div>

              <button
                onClick={handleClose}
                className="mt-8 px-8 py-3 rounded-sm bg-[#541827] text-white font-medium text-xs uppercase tracking-wider hover:bg-[#43121e] transition"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            /* Checkout screen */
            <div className="flex flex-col flex-1 min-h-0">
              {/* Header */}
              <div className="bg-[#541827] text-white px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-2 border-b border-[#43121e] shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src="/assets/duppati_logo_clean.png"
                    alt="DUPPATI"
                    className="h-8 sm:h-9 w-auto object-contain bg-white/95 p-1 rounded-sm shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-serif text-sm font-medium tracking-wide truncate">
                        Razorpay Gateway
                      </span>
                      <span className="text-[9px] bg-white/20 px-1.5 py-0.5 rounded-xs font-mono shrink-0">
                        SECURE
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-300 flex items-center gap-1 font-light truncate">
                      <Lock className="w-3 h-3 text-[#C28A42] shrink-0" />
                      256-Bit SSL Encrypted
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <p className="text-[10px] text-stone-300 uppercase tracking-wider font-light">
                      Total
                    </p>
                    <p className="text-sm sm:text-base font-bold font-mono">
                      ₹{total.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close checkout"
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <form onSubmit={handlePay} className="flex flex-col flex-1 min-h-0">
                <div className="p-4 sm:p-6 flex-1 overflow-y-auto overscroll-contain">
                  {checkoutError && (
                    <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                      {checkoutError}
                    </div>
                  )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Delivery details */}
                  <div>
                    <h4 className="font-serif font-normal text-[#29251F] text-base mb-3 flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#541827]" />
                      Delivery Destination
                    </h4>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-stone-600 mb-1 font-medium">Full Name</label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-3 py-2 rounded-sm border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-stone-600 mb-1 font-medium">
                            Mobile (+91)
                          </label>
                          <input
                            type="tel"
                            required
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full px-3 py-2 rounded-sm border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                          />
                        </div>
                        <div>
                          <label className="block text-stone-600 mb-1 font-medium">Pincode</label>
                          <input
                            type="text"
                            maxLength={6}
                            required
                            value={formData.pincode}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                pincode: e.target.value.replace(/\D/g, ""),
                              })
                            }
                            className="w-full px-3 py-2 rounded-sm border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-stone-600 mb-1 font-medium">
                          Street Address / House
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          className="w-full px-3 py-2 rounded-sm border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-stone-600 mb-1 font-medium">City</label>
                          <input
                            type="text"
                            required
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            className="w-full px-3 py-2 rounded-sm border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                          />
                        </div>
                        <div>
                          <label className="block text-stone-600 mb-1 font-medium">State</label>
                          <input
                            type="text"
                            required
                            value={formData.state}
                            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                            className="w-full px-3 py-2 rounded-sm border border-[#E5DDD0] bg-[#FAF6F0] focus:bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Methods */}
                  <div>
                    <h4 className="font-serif font-normal text-[#29251F] text-base mb-3 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#541827]" />
                      Select Payment Method
                    </h4>

                    {/* Method Selector Tabs */}
                    <div className="grid grid-cols-4 gap-1 p-1 bg-[#FAF6F0] border border-[#E5DDD0] rounded-sm mb-4 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => setMethod("upi")}
                        className={`py-1.5 rounded-xs transition ${
                          method === "upi"
                            ? "bg-white text-[#541827] shadow-xs font-semibold"
                            : "text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        UPI
                      </button>
                      <button
                        type="button"
                        onClick={() => setMethod("card")}
                        className={`py-1.5 rounded-xs transition ${
                          method === "card"
                            ? "bg-white text-[#541827] shadow-xs font-semibold"
                            : "text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        Cards
                      </button>
                      <button
                        type="button"
                        onClick={() => setMethod("netbanking")}
                        className={`py-1.5 rounded-xs transition ${
                          method === "netbanking"
                            ? "bg-white text-[#541827] shadow-xs font-semibold"
                            : "text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        NetBank
                      </button>
                      <button
                        type="button"
                        onClick={() => setMethod("cod")}
                        className={`py-1.5 rounded-xs transition ${
                          method === "cod"
                            ? "bg-white text-[#541827] shadow-xs font-semibold"
                            : "text-stone-600 hover:text-stone-900"
                        }`}
                      >
                        COD
                      </button>
                    </div>

                    {/* Method details */}
                    <div className="p-3.5 rounded-sm border border-[#E5DDD0] bg-[#FAF6F0] min-h-[160px] text-xs">
                      {method === "upi" && (
                        <div className="space-y-3">
                          <p className="font-medium text-stone-800">
                            Instant UPI Payment (GPay, PhonePe, Paytm)
                          </p>
                          <div className="grid grid-cols-3 gap-2">
                            <button
                              type="button"
                              onClick={() => setUpiOption("gpay")}
                              className={`p-2 rounded-sm border text-center transition flex flex-col items-center gap-1 ${
                                upiOption === "gpay"
                                  ? "border-[#541827] bg-white text-[#541827] font-semibold"
                                  : "border-[#E5DDD0] bg-white text-stone-700"
                              }`}
                            >
                              <Smartphone className="w-4 h-4 text-emerald-600" />
                              <span>GPay UPI</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setUpiOption("phonepe")}
                              className={`p-2 rounded-sm border text-center transition flex flex-col items-center gap-1 ${
                                upiOption === "phonepe"
                                  ? "border-[#541827] bg-white text-[#541827] font-semibold"
                                  : "border-[#E5DDD0] bg-white text-stone-700"
                              }`}
                            >
                              <Smartphone className="w-4 h-4 text-purple-600" />
                              <span>PhonePe</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setUpiOption("paytm")}
                              className={`p-2 rounded-sm border text-center transition flex flex-col items-center gap-1 ${
                                upiOption === "paytm"
                                  ? "border-[#541827] bg-white text-[#541827] font-semibold"
                                  : "border-[#E5DDD0] bg-white text-stone-700"
                              }`}
                            >
                              <Smartphone className="w-4 h-4 text-sky-600" />
                              <span>Paytm</span>
                            </button>
                          </div>
                          <input
                            type="text"
                            value={customUpi}
                            onChange={(e) => setCustomUpi(e.target.value)}
                            placeholder="Or enter UPI ID (e.g. mobile@upi)"
                            className="w-full px-3 py-2 rounded-sm border border-[#E5DDD0] bg-white text-[#29251F] focus:outline-none focus:border-[#541827]"
                          />
                        </div>
                      )}

                      {method === "card" && (
                        <div className="space-y-2.5">
                          <input
                            type="text"
                            placeholder="Card Number (Visa / Master / RuPay)"
                            defaultValue="4532 •••• •••• 8821"
                            className="w-full px-3 py-2 rounded-sm border border-[#E5DDD0] bg-white text-[#29251F]"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="MM/YY"
                              defaultValue="08/29"
                              className="w-full px-3 py-2 rounded-sm border border-[#E5DDD0] bg-white text-[#29251F]"
                            />
                            <input
                              type="password"
                              maxLength={4}
                              placeholder="CVV"
                              defaultValue="123"
                              className="w-full px-3 py-2 rounded-sm border border-[#E5DDD0] bg-white text-[#29251F]"
                            />
                          </div>
                        </div>
                      )}

                      {method === "netbanking" && (
                        <div className="space-y-2">
                          <p className="font-medium text-stone-800">Popular Banks:</p>
                          <div className="grid grid-cols-2 gap-2">
                            {["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank"].map(
                              (bank, i) => (
                                <label
                                  key={bank}
                                  className="flex items-center gap-2 p-2 rounded-sm border border-[#E5DDD0] bg-white text-stone-800 cursor-pointer"
                                >
                                  <input type="radio" name="bank" defaultChecked={i === 0} />
                                  <span>{bank}</span>
                                </label>
                              )
                            )}
                          </div>
                        </div>
                      )}

                      {method === "cod" && (
                        <div className="space-y-2 text-stone-700">
                          <p className="font-medium text-[#541827]">
                            Cash on Delivery via Shiprocket
                          </p>
                          <p className="text-[11px] text-stone-600 font-light leading-relaxed">
                            Pay with cash or UPI QR code at your doorstep upon receiving your parcel
                            from the delivery agent.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Breakdown */}
                    <div className="mt-4 p-3 rounded-sm bg-[#FAF6F0] border border-[#E5DDD0] space-y-1 text-xs text-stone-600 font-light">
                      <div className="flex justify-between">
                        <span>Items Subtotal:</span>
                        <span>₹{subtotal.toLocaleString("en-IN")}</span>
                      </div>
                      {discount > 0 && (
                        <div className="flex justify-between text-[#541827] font-medium">
                          <span>Promo Discount:</span>
                          <span>-₹{discount.toLocaleString("en-IN")}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Shiprocket Express:</span>
                        <span>{shippingFee === 0 ? "FREE" : `₹${shippingFee}`}</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-[#E5DDD0] text-[#29251F] font-bold text-sm">
                        <span>Payable Amount:</span>
                        <span className="font-mono">₹{total.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  </div>
                </div>

                </div>

                {/* Sticky Submit footer */}
                <div className="px-4 sm:px-6 py-3.5 border-t border-[#E5DDD0] bg-white flex items-center justify-between gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="text-xs text-stone-600 hover:text-stone-900 font-medium px-2 py-2 cursor-pointer"
                  >
                    Back to Bag
                  </button>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="px-6 sm:px-8 py-3 rounded-sm bg-[#541827] hover:bg-[#43121e] text-white font-medium text-xs uppercase tracking-wider flex items-center gap-2 shadow-xs transition disabled:opacity-60 cursor-pointer"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#C28A42]" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <span>Pay ₹{total.toLocaleString("en-IN")}</span>
                        <ArrowRight className="w-4 h-4 text-[#C28A42]" />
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
