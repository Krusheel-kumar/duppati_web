"use client";

import React, { useState } from "react";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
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
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result =
        mode === "login"
          ? await login(identifier, password)
          : await register({ name, email, phone, password });

      if (!result.ok) {
        setError(result.error || "Authentication failed");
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
          {title || (mode === "login" ? "Sign in to your account" : "Create your account")}
        </h3>
        {subtitle && <p className="text-xs text-[#736B63] mt-1">{subtitle}</p>}
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#FAF6F0] border border-[#E5DDD0]">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={`py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
            mode === "login" ? "bg-[#541827] text-white shadow-2xs" : "text-[#736B63]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError(null);
          }}
          className={`py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
            mode === "register" ? "bg-[#541827] text-white shadow-2xs" : "text-[#736B63]"
          }`}
        >
          Create Account
        </button>
      </div>

      {error && (
        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === "register" ? (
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                  Mobile Number *
                </label>
                <div className="flex items-center rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] px-3 py-2.5 focus-within:border-[#541827]">
                  <span className="text-xs font-semibold text-[#736B63] pr-2 border-r border-[#E5DDD0]">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="10-digit number"
                    className="flex-1 min-w-0 bg-transparent pl-2 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
                />
              </div>
            </div>
          </>
        ) : (
          <div>
            <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
              Email or Mobile Number *
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="you@example.com or 10-digit phone"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
            />
          </div>
        )}

        <div>
          <label className="block text-[10px] uppercase tracking-wider font-semibold text-[#736B63] mb-1">
            Password *
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6F0] border border-[#E5DDD0] text-sm focus:outline-none focus:border-[#541827]"
          />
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
              <span>{mode === "login" ? "Sign In & Continue" : "Create Account & Continue"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
