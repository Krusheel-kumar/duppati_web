"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check } from "lucide-react";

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
    <div className="relative min-h-[100dvh] w-full overflow-hidden flex flex-col justify-between bg-[#F3E6D6] text-[#231E19] selection:bg-[#541827] selection:text-white">
      {/* ============================================================== */}
      {/* 1. NATURAL PHOTOGRAPHIC BACKDROP (DESKTOP & MOBILE)            */}
      {/* ============================================================== */}
      <motion.div
        initial={{ scale: 1.04, opacity: 0.92 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute inset-0 z-0"
      >
        {/* Mobile / Tablet Portrait Backdrop (< lg) */}
        <Image
          src="/assets/hero/launch-bg-mobile.jpg"
          alt="DUPPATI sunlit artisan bedroom with handblock printed textiles"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center lg:hidden"
        />

        {/* Desktop Landscape Backdrop (lg+) */}
        <Image
          src="/assets/hero/launch-bg.jpg"
          alt="DUPPATI sunlit artisan bedroom with handblock printed textiles"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center hidden lg:block"
        />

        {/* Whisper-light central warm veil so plaster texture & shadows stay rich */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 68% 54% at 50% 45%, rgba(251,241,228,0.42) 0%, rgba(251,241,228,0.12) 60%, transparent 100%)",
          }}
        />

        {/* Subtle warm bottom fade for natural footer legibility */}
        <div
          className="absolute inset-x-0 bottom-0 h-36 sm:h-32"
          style={{
            background:
              "linear-gradient(to top, rgba(246,236,223,0.92) 0%, rgba(246,236,223,0.65) 55%, transparent 100%)",
          }}
        />
      </motion.div>

      {/* ============================================================== */}
      {/* 2. TOP-CENTER LOGO — TIGHT TO TOP, CLEAR OF FLOWERS, 1 SPARKLE */}
      {/* ============================================================== */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 w-full pt-1 sm:pt-3 lg:pt-4 px-4 flex flex-col items-center"
      >
        <motion.div
          animate={{ scale: [1, 1.015, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="relative w-48 h-16 sm:w-64 sm:h-22 lg:w-76 lg:h-24 ml-6 sm:ml-0"
        >
          <Image
            src="/assets/duppatilogo.png"
            alt="DUPPATI Cozy Home"
            fill
            priority
            sizes="(max-width: 640px) 192px, (max-width: 1024px) 256px, 304px"
            className="object-contain object-top drop-shadow-[0_2px_12px_rgba(255,255,255,0.5)]"
          />

          {/* Single Minimal Sparkle Accent */}
          <motion.span
            aria-hidden="true"
            animate={{ opacity: [0.25, 0.95, 0.25], scale: [0.85, 1.15, 0.85] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute top-0.5 -right-2 sm:right-0 z-20 text-[#C28A42] text-[11px] leading-none select-none"
          >
            ✦
          </motion.span>
        </motion.div>
      </motion.header>

      {/* ============================================================== */}
      {/* 3. CENTER EDITORIAL STAGE (CLEAR BREATHING SPACE BELOW LOGO)   */}
      {/* ============================================================== */}
      <main className="relative z-20 flex-1 flex items-center justify-center px-6 sm:px-8 pt-10 pb-8 sm:pt-12 sm:pb-10">
        <div className="w-full max-w-lg mx-auto text-center flex flex-col items-center">
          {/* Quiet Heritage Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center gap-3 mb-4 sm:mb-5"
          >
            <span className="h-[1px] w-7 sm:w-10 bg-[#541827]/35" />
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#541827] font-medium">
              Launching Soon
            </span>
            <span className="h-[1px] w-7 sm:w-10 bg-[#541827]/35" />
          </motion.div>

          {/* Editorial Serif Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif text-[38px] sm:text-5xl lg:text-[56px] font-normal text-[#231E19] leading-[1.08] tracking-[-0.01em]"
          >
            Something beautiful{" "}
            <span className="italic text-[#541827] block mt-1">
              is taking shape.
            </span>
          </motion.h1>

          {/* Concise Brand Narrative */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 sm:mt-5 text-[13px] sm:text-[15px] text-[#4A4037] font-normal leading-relaxed max-w-md mx-auto"
          >
            Handcrafted Indian home textiles — pure organic cotton, timeless
            block prints, and everyday comfort, woven for your home.
          </motion.p>

          {/* Minimalist Architectural Underline Email Capture (Tekla / Good Earth style) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 sm:mt-9 w-full max-w-sm"
          >
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="inline-flex items-center justify-center gap-2 py-2.5 border-b border-[#541827]/40 text-[#541827] text-xs sm:text-sm font-medium"
                >
                  <Check className="w-4 h-4 text-[#C28A42] shrink-0" />
                  <span>Thank you — we will write to you at launch.</span>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  className="flex items-center border-b border-[#231E19]/35 focus-within:border-[#541827] transition-colors pb-1.5"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email for early access"
                    aria-label="Email address for early access"
                    className="flex-1 bg-transparent py-2 text-[#231E19] placeholder:text-[#6B5F53] text-xs sm:text-sm focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="pl-3 py-2 text-[11px] uppercase tracking-[0.22em] font-semibold text-[#541827] hover:text-[#231E19] transition-colors inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <span>Notify Me</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>

      {/* ============================================================== */}
      {/* 4. MINIMAL COPYRIGHT FOOTER                                    */}
      {/* ============================================================== */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.8 }}
        className="relative z-20 w-full px-6 pb-6 pt-4"
      >
        <div className="max-w-5xl mx-auto border-t border-[#231E19]/12 pt-4 flex items-center justify-center">
          <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#4A4037] text-center">
            © 2026 DUPPATI Cozy Home. All rights reserved.
          </p>
        </div>
      </motion.footer>
    </div>
  );
}
