"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, Check, Sparkles } from "lucide-react";

export default function GettingStarted() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <div className="min-h-[100dvh] flex flex-col justify-between bg-[#F7F1E8] text-[#29251F] selection:bg-[#541827] selection:text-white">
      {/* Minimal Header */}
      <header className="w-full border-b border-[#E5DDD0]/80 bg-[#F7F1E8]/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between">
          <div className="relative w-32 h-10 sm:w-40 sm:h-12">
            <Image
              src="/assets/duppati_logo_clean.png"
              alt="DUPPATI Cozy Home"
              fill
              priority
              sizes="(max-width: 640px) 128px, 160px"
              className="object-contain object-left"
            />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FCFAF7] border border-[#E5DDD0] text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-medium text-[#541827]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C28A42] animate-pulse" />
            <span>Getting Started</span>
          </div>
        </div>
      </header>

      {/* Main Content: Responsive Desktop Split & Mobile Stack */}
      <main className="flex-1 flex items-center w-full py-8 sm:py-12 lg:py-16">
        <div className="max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 items-center">
            {/* Editorial Visual — Shown first on mobile for warm visual hook, right on desktop */}
            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative aspect-[4/3] sm:aspect-[16/11] lg:aspect-[5/4] w-full overflow-hidden rounded-lg border border-[#E5DDD0] bg-[#EFE7DC] shadow-[0_20px_50px_-20px_rgba(41,37,31,0.18)]">
                  <Image
                    src="/assets/hero/jaipur-chic-bedroom.png"
                    alt="Handcrafted Indian home textiles by DUPPATI"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#29251F]/35 via-transparent to-transparent" />

                  <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 flex items-center justify-between text-white">
                    <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-medium bg-[#29251F]/65 backdrop-blur-md px-3 py-1.5 rounded-sm border border-white/15">
                      Handblock &amp; Pure Cotton
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#F7F1E8]/90">
                      <Sparkles className="w-3.5 h-3.5 text-[#C28A42]" />
                      Jaipur Atelier
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Brand Message & Launch Notification */}
            <div className="order-2 lg:order-1 lg:col-span-6 space-y-5 sm:space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#C28A42] font-semibold">
                <span>DUPPATI Cozy Home</span>
                <span className="text-[#D4C9BC]">•</span>
                <span>Launching Soon</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-normal text-[#29251F] leading-[1.12] tracking-tight">
                We are getting started.{" "}
                <span className="italic text-[#541827] block sm:inline">
                  Something timeless is taking shape.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#5E564E] font-light leading-relaxed max-w-xl mx-auto lg:mx-0">
                Our new digital home is currently being crafted. Soon, you will be able to explore
                our curated collection of pure organic cotton bed covers, handblock-printed quilts,
                and everyday home comforts.
              </p>

              {/* Minimal Launch Notify Form */}
              <div className="pt-1 max-w-md mx-auto lg:mx-0">
                {submitted ? (
                  <div className="flex items-center justify-center lg:justify-start gap-2.5 px-4 py-3.5 rounded-md bg-[#541827] text-white text-xs sm:text-sm font-medium shadow-xs">
                    <Check className="w-4 h-4 text-[#C28A42] shrink-0" />
                    <span>Thank you! We&apos;ll notify you as soon as we launch.</span>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    className="flex flex-col sm:flex-row gap-2.5"
                  >
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email for launch updates"
                      aria-label="Email address for launch updates"
                      className="flex-1 px-4 py-3 rounded-md bg-[#FCFAF7] border border-[#D4C9BC] text-[#29251F] placeholder:text-[#8C8277] text-xs sm:text-sm focus:outline-none focus:border-[#541827] transition"
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-md bg-[#541827] hover:bg-[#661d2f] text-white text-xs uppercase tracking-[0.18em] font-semibold transition flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                    >
                      <span>Notify Me</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C28A42]" />
                    </button>
                  </form>
                )}
              </div>

              {/* Subtle Craft Pillars */}
              <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-[11px] uppercase tracking-[0.16em] text-[#736B63]">
                <span>100% Organic Cotton</span>
                <span className="text-[#D4C9BC]">•</span>
                <span>Artisan Handblock</span>
                <span className="text-[#D4C9BC]">•</span>
                <span>Jaipur Craftsmanship</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full border-t border-[#E5DDD0]/80 bg-[#F7F1E8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#736B63] tracking-wide">
          <p>© 2026 DUPPATI Cozy Home. All rights reserved.</p>
          <p>Sanganer, Jaipur • Crafted for Thoughtful Homes</p>
        </div>
      </footer>
    </div>
  );
}
