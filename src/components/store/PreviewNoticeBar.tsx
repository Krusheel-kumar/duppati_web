"use client";

import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";

export default function PreviewNoticeBar() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div
      role="status"
      className="w-full bg-[#231E19] text-[#F7F1E8] border-b border-[#C28A42]/35 px-3 sm:px-6 py-2 text-center relative z-50"
    >
      <div className="max-w-[1440px] mx-auto flex items-center justify-center gap-2 pr-6">
        <Sparkles className="w-3.5 h-3.5 text-[#C28A42] shrink-0 hidden sm:inline" />
        <p className="text-[10px] sm:text-xs tracking-wide leading-snug">
          <span className="uppercase tracking-[0.18em] font-semibold text-[#E6B87A] mr-1.5">
            Preview &amp; Testing Stage
          </span>
          <span className="text-[#D4C9BC]">
            — This site is currently under active development. Orders placed are for preview
            testing only.
          </span>
        </p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss preview notice"
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-1 text-[#A89C8E] hover:text-white cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
