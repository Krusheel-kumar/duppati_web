"use client";

import React, { useState } from "react";
import { ArrowRight, KeyRound, Loader2, Phone, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface CustomerAuthFormProps {
  onSuccess?: () => void;
  title?: string;
  subtitle?: string;
}

export default function CustomerAuthForm({
  onSuccess,
  title,
  subtitle,
}: CustomerAuthFormProps) {
  const { sendOtp, verifyOtp } = useAuth();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isExistingUser, setIsExistingUser] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await sendOtp(cleanPhone);
      if (!res.ok) {
        setError(res.error || "Failed to send OTP.");
        return;
      }
      setIsExistingUser(Boolean(res.exists));
      setDemoOtpHint(res.demoOtp || "123456");
      setStep("otp");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "");
    const cleanOtp = otp.replace(/\D/g, "");

    if (cleanOtp.length < 4) {
      setError("Please enter the 6-digit OTP.");
      return;
    }
    if (!isExistingUser && name.trim().length < 2) {
      setError("Please enter your full name to create your account.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await verifyOtp({
        phone: cleanPhone,
        otp: cleanOtp,
        name: isExistingUser ? undefined : name.trim(),
        email: isExistingUser ? undefined : email.trim() || undefined,
      });
      if (!res.ok) {
        setError(res.error || "OTP verification failed.");
        return;
      }
      onSuccess?.();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5DDD0] p-4 sm:p-5 space-y-4">
      <div>
        <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] font-semibold text-[#C28A42]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>DUPPATI Customer Account</span>
        </div>
        <h3 className="font-serif text-xl text-[#29251F] mt-1">
          {title ||
            (step === "phone"
              ? "Sign in or create account"
              : isExistingUser
              ? "Verify OTP to sign in"
              : "Complete your account")}
        </h3>
        {subtitle && <p className="text-xs text-[#736B63] mt-1">{subtitle}</p>}
      </div>

      {error && (
        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}

      {step === "phone" ? (
        <form onSubmit={handleSendOtp} className="space-y-3.5">
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
              Mobile Number *
            </label>
            <div className="flex items-center rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] px-3 py-2.5 focus-within:border-[#541827]">
              <span className="text-xs font-semibold text-[#736B63] pr-2 border-r border-[#E5DDD0] flex items-center gap-1">
                <Phone className="w-3 h-3" /> +91
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 10-digit mobile number"
                className="flex-1 min-w-0 bg-transparent pl-2.5 text-sm focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-[#736B63] mt-1.5">
              Quick OTP login — no password required.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Send OTP</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-3.5">
          <div className="flex items-center justify-between text-xs bg-[#FAF6F0] border border-[#E5DDD0] rounded-lg px-3 py-2">
            <span className="text-[#29251F] font-medium">+91 {phone}</span>
            <button
              type="button"
              onClick={() => {
                setStep("phone");
                setOtp("");
                setError(null);
              }}
              className="text-[#541827] font-semibold hover:underline cursor-pointer"
            >
              Change
            </button>
          </div>

          {demoOtpHint && (
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between gap-2 text-xs text-amber-900">
              <span>
                Demo Mode OTP: <strong className="font-mono tracking-wider">{demoOtpHint}</strong>
              </span>
              <button
                type="button"
                onClick={() => setOtp(demoOtpHint)}
                className="px-2.5 py-1 rounded-full bg-amber-900 text-white text-[10px] font-semibold uppercase tracking-wider cursor-pointer hover:bg-amber-800"
              >
                Auto-fill
              </button>
            </div>
          )}

          {!isExistingUser && (
            <>
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Ananya Sharma"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
              6-Digit OTP *
            </label>
            <div className="flex items-center rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] px-3 py-2.5 focus-within:border-[#541827]">
              <KeyRound className="w-4 h-4 text-[#736B63] mr-2 shrink-0" />
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit OTP"
                className="flex-1 min-w-0 bg-transparent text-sm tracking-[0.25em] font-mono focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-[#541827] hover:bg-[#41111d] text-white text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>{isExistingUser ? "Verify & Sign In" : "Verify & Create Account"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
