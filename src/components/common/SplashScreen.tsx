"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";

interface SplashScreenProps {
  durationMs?: number;
  onComplete?: () => void;
}

export default function SplashScreen({
  durationMs = 3000,
  onComplete,
}: SplashScreenProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const dismiss = useCallback(() => {
    setIsFadingOut(true);
  }, []);

  useEffect(() => {
    const fadeDuration = 700;
    const exitDelay = Math.max(0, durationMs - fadeDuration);

    const exitTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, exitDelay);

    const finishTimer = setTimeout(() => {
      setIsVisible(false);
      onCompleteRef.current?.();
    }, durationMs);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(finishTimer);
    };
  }, [durationMs]);

  useEffect(() => {
    if (!isFadingOut) return;
    const quickFinish = setTimeout(() => {
      setIsVisible(false);
      onCompleteRef.current?.();
    }, 700);
    return () => clearTimeout(quickFinish);
  }, [isFadingOut]);

  if (!isVisible) return null;

  return (
    <aside
      aria-label="Welcome to DUPPATI"
      onClick={dismiss}
      className={`fixed inset-0 z-[9999] flex h-[100dvh] w-full items-center justify-center overflow-hidden select-none cursor-pointer transition-all duration-700 ease-out ${
        isFadingOut
          ? "opacity-0 scale-[1.02] pointer-events-none"
          : "opacity-100 scale-100"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 45%, #FFFFFF 0%, #FCFAF7 42%, #F7F1E8 78%, #EFE7DC 100%)",
      }}
    >
      {/* Subtle Ambient Champagne Glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] h-[280px] sm:w-[460px] sm:h-[460px] rounded-full bg-[#E8D3B4]/30 blur-[90px]" />

      {/* Hairline Minimalist Frame Ring */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[240px] sm:w-[380px] sm:h-[380px] rounded-full border border-[#C28A42]/15 animate-splash-ring" />

      {/* Center Stage: Logo Only */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6">
        <div className="relative w-56 h-24 sm:w-72 sm:h-32 md:w-88 md:h-40 flex items-center justify-center animate-splash-logo">
          <div className="relative w-full h-full">
            <Image
              src="/assets/duppatilogo.png"
              alt="DUPPATI Cozy Home"
              fill
              priority
              sizes="(max-width: 640px) 224px, (max-width: 768px) 288px, 352px"
              className="object-contain drop-shadow-[0_6px_24px_rgba(41,37,31,0.06)]"
            />

            {/* Delicate Light Sheen */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/45 to-transparent -skew-x-12 animate-brand-gleam" />
            </div>
          </div>
        </div>

        {/* Ultra-thin Gold Progress Hairline */}
        <div className="mt-7 w-20 sm:w-28 h-[1.5px] rounded-full bg-[#E5DDD0] overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-transparent via-[#C28A42] to-transparent animate-splash-line" />
        </div>
      </div>

      <style jsx>{`
        @keyframes splashLogoReveal {
          0% {
            opacity: 0;
            transform: scale(0.95);
            filter: blur(8px);
          }
          45% {
            opacity: 1;
            transform: scale(1);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: scale(1.015);
            filter: blur(0px);
          }
        }
        @keyframes splashRing {
          0% {
            opacity: 0;
            transform: scale(0.92);
          }
          50% {
            opacity: 0.7;
          }
          100% {
            opacity: 0;
            transform: scale(1.18);
          }
        }
        @keyframes splashLine {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        .animate-splash-logo {
          animation: splashLogoReveal 2.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-splash-ring {
          animation: splashRing 3.2s cubic-bezier(0.2, 0.8, 0.4, 1) infinite;
        }
        .animate-splash-line {
          animation: splashLine 1.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .animate-splash-logo,
          .animate-splash-ring,
          .animate-splash-line {
            animation: none;
          }
        }
      `}</style>
    </aside>
  );
}
