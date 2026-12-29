"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Check,
  X,
  PackageCheck,
  Truck,
  CheckCircle2,
  Clock,
  Phone,
  MapPin,
  RefreshCw,
  ZoomIn,
} from "lucide-react";
import type { OrderRecord, OrderStatus } from "@/lib/orderRepo";
import { apiFetch } from "@/lib/api";

interface AdminOrdersTabProps {
  orders: OrderRecord[];
  onRefresh: () => void;
  onStatusUpdated: (updated: OrderRecord) => void;
}

const STATUS_FILTERS: { id: "ALL" | OrderStatus; label: string }[] = [
  { id: "ALL", label: "All Orders" },
  { id: "NEW", label: "New" },
  { id: "ACCEPTED", label: "Accepted" },
  { id: "PACKED", label: "Packed" },
  { id: "SHIPPED", label: "Shipped" },
  { id: "DELIVERED", label: "Delivered" },
  { id: "CANCELLED", label: "Cancelled" },
];

const PIPELINE_STEPS: OrderStatus[] = ["NEW", "ACCEPTED", "PACKED", "SHIPPED", "DELIVERED"];

const STATUS_BADGE: Record<OrderStatus, string> = {
  NEW: "bg-amber-50 text-amber-800 border-amber-200",
  ACCEPTED: "bg-blue-50 text-blue-800 border-blue-200",
  PACKED: "bg-indigo-50 text-indigo-800 border-indigo-200",
  SHIPPED: "bg-purple-50 text-purple-800 border-purple-200",
  DELIVERED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-rose-50 text-rose-700 border-rose-200",
};

export default function AdminOrdersTab({
  orders,
  onRefresh,
  onStatusUpdated,
}: AdminOrdersTabProps) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | OrderStatus>("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [zoomImage, setZoomImage] = useState<{ src: string; title: string } | null>(null);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "ALL") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleTransition = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await apiFetch(
        `/api/admin/orders/${orderId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        },
        "admin"
      );
      if (res.ok) {
        const data = (await res.json()) as { order: OrderRecord };
        onStatusUpdated(data.order);
      }
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#E5DDD0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {STATUS_FILTERS.map((tab) => {
            const count =
              tab.id === "ALL"
                ? orders.length
                : orders.filter((o) => o.status === tab.id).length;
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-[#541827] text-white"
                    : "bg-[#FAF6F0] text-[#29251F] border border-[#E5DDD0] hover:border-[#C28A42]"
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-full border border-[#E5DDD0] bg-[#FAF6F0] hover:border-[#541827] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5 text-[#C28A42]" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5DDD0] py-16 text-center px-6 space-y-2">
          <Clock className="w-8 h-8 text-[#C28A42] mx-auto opacity-80" />
          <h3 className="font-serif text-xl text-[#29251F]">No orders in this queue</h3>
          <p className="text-xs text-[#736B63] max-w-md mx-auto">
            Place a test order from your storefront (`/store`), and it will appear here
            immediately for acceptance and dispatch.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const busy = updatingId === order.id;
            const currentStepIdx = PIPELINE_STEPS.indexOf(order.status);

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-[#E5DDD0] p-4 sm:p-6 space-y-5 shadow-2xs"
              >
                {/* Top Row: Order ID, Status, Payment, Total */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#E5DDD0]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-base font-bold text-[#541827]">
                      {order.id}
                    </span>
                    <span
                      className={`px-3 py-0.5 rounded-full text-[11px] font-semibold border ${
                        STATUS_BADGE[order.status]
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAF6F0] border border-[#E5DDD0] text-[11px] font-medium text-[#29251F]">
                      {order.paymentMethod} •{" "}
                      {order.paymentStatus === "PAID" ? "Paid" : "Collect on Delivery"}
                    </span>
                    {order.awbCode && (
                      <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 text-[11px] font-mono">
                        AWB: {order.awbCode}
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-semibold text-[#29251F]">
                      ₹{order.total.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-[#736B63]">
                      {new Date(order.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>

                {/* Visual Fulfillment Pipeline */}
                {order.status !== "CANCELLED" && (
                  <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                    {PIPELINE_STEPS.map((step, idx) => {
                      const done = currentStepIdx >= idx;
                      return (
                        <div key={step} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              done ? "bg-[#541827]" : "bg-[#EFE5D7]"
                            }`}
                          />
                          <p
                            className={`text-[9px] sm:text-[10px] uppercase tracking-wider text-center font-semibold ${
                              done ? "text-[#541827]" : "text-stone-400"
                            }`}
                          >
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Middle: Clear Packing Items + Customer Address */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Items Ordered — Large Crystal-Clear Images for Mistake-Free Packing */}
                  <div className="lg:col-span-8 space-y-2.5">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#736B63] font-semibold">
                      Items to Pack (Click photo to zoom)
                    </p>
                    {order.items.map((item, idx) => (
                      <div
                        key={item.productId + idx}
                        className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#FAF6F0]/60 border border-[#E5DDD0]"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <button
                            type="button"
                            onClick={() =>
                              setZoomImage({ src: item.image, title: `${item.name} (${item.variant})` })
                            }
                            className="relative w-20 h-24 sm:w-24 sm:h-28 rounded-xl overflow-hidden bg-white border border-[#E5DDD0] shrink-0 group cursor-zoom-in shadow-2xs"
                          >
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              quality={95}
                              sizes="96px"
                              className="object-cover"
                            />
                            <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-black/65 text-white flex items-center justify-center opacity-85 group-hover:opacity-100">
                              <ZoomIn className="w-3.5 h-3.5" />
                            </span>
                          </button>

                          <div className="min-w-0 space-y-1.5">
                            <p className="font-serif text-base sm:text-lg text-[#29251F] leading-snug">
                              {item.name}
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E5DDD0] text-xs font-medium text-[#29251F]">
                                {item.variant}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-[#541827] text-white text-xs font-bold">
                                Qty: {item.quantity}
                              </span>
                            </div>
                          </div>
                        </div>

                        <span className="text-sm sm:text-base font-semibold text-[#29251F] shrink-0">
                          ₹{(item.unitPrice * item.quantity).toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Customer Shipping Card */}
                  <div className="lg:col-span-4 space-y-2.5">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#736B63] font-semibold">
                      Customer &amp; Delivery
                    </p>
                    <div className="p-4 rounded-xl bg-[#FAF6F0] border border-[#E5DDD0] space-y-2 text-xs">
                      <p className="font-semibold text-[#29251F] text-sm">
                        {order.customer.name}
                      </p>
                      <p className="flex items-center gap-1.5 text-[#4A4037]">
                        <Phone className="w-3.5 h-3.5 text-[#C28A42] shrink-0" />
                        <span>{order.customer.phone}</span>
                      </p>
                      <p className="text-[#736B63] pl-5 truncate">{order.customer.email}</p>
                      <p className="flex items-start gap-1.5 text-[#4A4037] pt-1 border-t border-[#E5DDD0]">
                        <MapPin className="w-3.5 h-3.5 text-[#C28A42] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">
                          {order.customer.address}, {order.customer.city},{" "}
                          {order.customer.state} — <strong>{order.customer.pincode}</strong>
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#E5DDD0]">
                  {order.status === "NEW" && (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleTransition(order.id, "CANCELLED")}
                        className="px-4 py-2 rounded-full border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Decline</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleTransition(order.id, "ACCEPTED")}
                        className="px-5 py-2.5 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Accept Order</span>
                      </button>
                    </>
                  )}

                  {order.status === "ACCEPTED" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleTransition(order.id, "PACKED")}
                      className="px-5 py-2.5 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                      <span>Mark Packed</span>
                    </button>
                  )}

                  {order.status === "PACKED" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleTransition(order.id, "SHIPPED")}
                      className="px-5 py-2.5 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Dispatch &amp; Generate AWB</span>
                    </button>
                  )}

                  {order.status === "SHIPPED" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleTransition(order.id, "DELIVERED")}
                      className="px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Delivered</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* High-Clarity Image Zoom Lightbox for Packers */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="px-4 py-3 border-b border-[#E5DDD0] flex items-center justify-between">
              <p className="font-serif text-base text-[#29251F] truncate pr-4">
                {zoomImage.title}
              </p>
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                className="p-1.5 rounded-full hover:bg-stone-100 text-stone-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative aspect-[4/3] w-full bg-[#EFE5D7]">
              <Image
                src={zoomImage.src}
                alt={zoomImage.title}
                fill
                quality={95}
                sizes="(max-width: 640px) 100vw, 576px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
