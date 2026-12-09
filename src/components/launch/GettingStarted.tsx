"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check, Sparkles } from "lucide-react";

const FLOATING_MOTES = [
  { id: 1, left: "28%", top: "24%", size: 4, duration: 7, delay: 0 },
  { id: 2, left: "66%", top: "20%", size: 5, duration: 9, delay: 1.2 },
  { id: 3, left: "42%", top: "68%", size: 3, duration: 8, delay: 0.6 },
  { id: 4, left: "58%", top: "54%", size: 4, duration: 10, delay: 2.0 },
  { id: 5, left: "35%", top: "42%", size: 3, duration: 7.5, delay: 1.5 },
];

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
    <div className="relative min-h-[100dvh] w-full overflow-hidden flex flex-col justify-between bg-[#F7F1E8] text-[#29251F] selection:bg-[#541827] selection:text-white">
      {/* ============================================================== */}
      {/* 1. FULL-BLEED ATMOSPHERIC BACKDROP WITH MOTION PARALLAX        */}
      {/* ============================================================== */}
      <motion.div
        initial={{ scale: 1.07, opacity: 0.85 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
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

        {/* Soft Central Sunlit Readability Scrim (keeps left textiles & right lantern visible on desktop, crisp contrast on mobile) */}
        <div
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              "radial-gradient(ellipse 75% 58% at 50% 46%, rgba(253,249,243,0.88) 0%, rgba(249,242,232,0.62) 56%, rgba(247,241,232,0.10) 100%)",
          }}
        />
        <div
          className="hidden lg:block absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 46% 68% at 50% 48%, rgba(253,249,243,0.88) 0%, rgba(249,242,232,0.58) 58%, rgba(247,241,232,0.06) 100%)",
          }}
        />
      </motion.div>

      {/* ============================================================== */}
      {/* 2. SUBTLE FLOATING GOLDEN SUN-MOTES (REACT MOTION)             */}
      {/* ============================================================== */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {FLOATING_MOTES.map((mote) => (
          <motion.span
            key={mote.id}
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
            }}
            animate={{
              y: [0, -18, 0],
              x: [0, 8, -4, 0],
              opacity: [0.15, 0.65, 0.15],
            }}
            transition={{
              duration: mote.duration,
              delay: mote.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute rounded-full bg-[#C28A42] blur-[0.5px]"
          />
        ))}
      </div>

      {/* ============================================================== */}
      {/* 3. TOP-CENTER BRAND LOGO & IDENTITY                            */}
      {/* ============================================================== */}
      <motion.header
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 w-full pt-6 sm:pt-8 lg:pt-10 px-4 flex flex-col items-center"
      >
        <div className="relative px-6 py-2.5 sm:px-8 sm:py-3 rounded-full bg-[#FCFAF7]/85 backdrop-blur-md border border-[#E5DDD0]/90 shadow-[0_10px_30px_-10px_rgba(41,37,31,0.14)] flex flex-col items-center">
          <div className="relative w-36 h-12 sm:w-44 sm:h-14">
            <Image
              src="/assets/duppatilogo.png"
              alt="DUPPATI Cozy Home"
              fill
              priority
              sizes="(max-width: 640px) 144px, 176px"
              className="object-contain"
            />
          </div>
        </div>
      </motion.header>

      {/* ============================================================== */}
      {/* 4. CENTER STAGE: HEADLINE + GRAPHICAL "LAUNCHING SOON" BANNER  */}
      {/* ============================================================== */}
      <main className="relative z-20 flex-1 flex items-center justify-center px-5 sm:px-8 py-6">
        <div className="w-full max-w-xl mx-auto text-center flex flex-col items-center">
          {/* Animated Gold Hairline Ornament */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.85, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center gap-3 mb-4 sm:mb-5"
          >
            <span className="h-[1px] w-10 sm:w-14 bg-gradient-to-r from-transparent to-[#C28A42]" />
            <Sparkles className="w-3.5 h-3.5 text-[#C28A42]" />
            <span className="h-[1px] w-10 sm:w-14 bg-gradient-to-l from-transparent to-[#C28A42]" />
          </motion.div>

          {/* Main Editorial Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif text-4xl sm:text-5xl lg:text-[56px] font-normal text-[#29251F] leading-[1.1] tracking-tight drop-shadow-[0_1px_12px_rgba(255,255,255,0.65)]"
          >
            Something beautiful{" "}
            <span className="italic text-[#541827] block mt-1">
              is taking shape.
            </span>
          </motion.h1>

          {/* Warm Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 sm:mt-5 text-sm sm:text-base text-[#4A433B] font-normal leading-relaxed max-w-md mx-auto"
          >
            Handcrafted Indian home textiles — pure organic cotton, timeless
            block prints, and everyday comfort, woven for your home.
          </motion.p>

          {/* Graphical "Launching Soon" Banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 sm:mt-7"
          >
            <div className="relative inline-flex items-center gap-3 px-6 sm:px-8 py-3 rounded-full bg-gradient-to-r from-[#541827] via-[#681E30] to-[#541827] text-white border border-[#C28A42]/60 shadow-[0_14px_34px_-10px_rgba(84,24,39,0.5)] overflow-hidden">
              {/* Sweeping Gold Light Sheen */}
              <motion.div
                aria-hidden="true"
                animate={{ x: ["-140%", "220%"] }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  ease: "easeInOut",
                }}
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#E8D3B4]/30 to-transparent -skew-x-12"
              />

              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E8D3B4] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C28A42]" />
              </span>

              <span className="relative text-xs sm:text-[13px] font-semibold uppercase tracking-[0.28em] text-[#FCFAF7]">
                Launching Soon
              </span>
            </div>
          </motion.div>

          {/* Frosted Notify Me Bar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 sm:mt-7 w-full max-w-md"
          >
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="submitted"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-full bg-[#FCFAF7]/95 backdrop-blur-md border border-[#C28A42]/50 text-[#541827] text-xs sm:text-sm font-medium shadow-md"
                >
                  <Check className="w-4 h-4 text-[#C28A42] shrink-0" />
                  <span>You&apos;re on the list — we&apos;ll notify you at launch.</span>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-2xl sm:rounded-full bg-[#FCFAF7]/92 backdrop-blur-md border border-[#E5DDD0] shadow-[0_12px_32px_-12px_rgba(41,37,31,0.18)]"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email for early access"
                    aria-label="Email address for early access"
                    className="flex-1 px-4 py-2.5 bg-transparent text-[#29251F] placeholder:text-[#7A7065] text-xs sm:text-sm focus:outline-none text-center sm:text-left"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl sm:rounded-full bg-[#29251F] hover:bg-[#541827] text-white text-[11px] uppercase tracking-[0.2em] font-semibold transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                  >
                    <span>Notify Me</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C28A42]" />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </main>

      {/* ============================================================== */}
      {/* 5. MINIMAL BOTTOM STRIP                                        */}
      {/* ============================================================== */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.0 }}
        className="relative z-20 w-full pb-5 pt-3 px-5"
      >
        <div className="max-w-fit mx-auto px-5 py-2 rounded-full bg-[#FCFAF7]/80 backdrop-blur-md border border-[#E5DDD0]/80 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#5E564E] shadow-xs">
          <span>© 2026 DUPPATI Cozy Home</span>
          <span className="text-[#C28A42]">•</span>
          <span>Sanganer, Jaipur</span>
        </div>
      </motion.footer>
    </div>
  );
}
