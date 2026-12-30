"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { PublicCustomer } from "@/lib/customerRepo";
import { apiFetch, CUSTOMER_TOKEN_KEY } from "@/lib/api";

interface AuthContextType {
  customer: PublicCustomer | null;
  isAuthLoading: boolean;
  refreshSession: () => Promise<void>;
  sendOtp: (
    phone: string
  ) => Promise<{ ok: boolean; exists?: boolean; demoOtp?: string; error?: string }>;
  verifyOtp: (input: {
    phone: string;
    otp: string;
    msg91AccessToken?: string;
    name?: string;
    email?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [customer, setCustomer] = useState<PublicCustomer | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const res = await apiFetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { customer: PublicCustomer | null };
        setCustomer(data.customer || null);
      }
    } catch {
      setCustomer(null);
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const sendOtp = async (phone: string) => {
    const res = await apiFetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      exists?: boolean;
      demoOtp?: string;
      error?: string;
    };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error || "Could not send OTP" };
    }
    return { ok: true, exists: data.exists, demoOtp: data.demoOtp };
  };

  const verifyOtp = async (input: {
    phone: string;
    otp: string;
    msg91AccessToken?: string;
    name?: string;
    email?: string;
  }) => {
    const res = await apiFetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = (await res.json()) as {
      customer?: PublicCustomer;
      token?: string;
      error?: string;
    };
    if (!res.ok || !data.customer) {
      return { ok: false, error: data.error || "OTP verification failed" };
    }
    if (data.token) localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token);
    setCustomer(data.customer);
    return { ok: true };
  };

  const login = async (identifier: string, password: string) => {
    const res = await apiFetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const data = (await res.json()) as {
      customer?: PublicCustomer;
      token?: string;
      error?: string;
    };
    if (!res.ok || !data.customer) {
      return { ok: false, error: data.error || "Login failed" };
    }
    if (data.token) localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token);
    setCustomer(data.customer);
    return { ok: true };
  };

  const register = async (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const res = await apiFetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = (await res.json()) as {
      customer?: PublicCustomer;
      token?: string;
      error?: string;
    };
    if (!res.ok || !data.customer) {
      return { ok: false, error: data.error || "Registration failed" };
    }
    if (data.token) localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token);
    setCustomer(data.customer);
    return { ok: true };
  };

  const logout = async () => {
    await apiFetch("/api/auth/me", { method: "DELETE" });
    localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    setCustomer(null);
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        isAuthLoading,
        refreshSession,
        sendOtp,
        verifyOtp,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
