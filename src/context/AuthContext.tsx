"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { PublicCustomer } from "@/lib/customerRepo";

interface AuthContextType {
  customer: PublicCustomer | null;
  isAuthLoading: boolean;
  refreshSession: () => Promise<void>;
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
      const res = await fetch("/api/auth/me", { cache: "no-store" });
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

  const login = async (identifier: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier, password }),
    });
    const data = (await res.json()) as { customer?: PublicCustomer; error?: string };
    if (!res.ok || !data.customer) {
      return { ok: false, error: data.error || "Login failed" };
    }
    setCustomer(data.customer);
    return { ok: true };
  };

  const register = async (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = (await res.json()) as { customer?: PublicCustomer; error?: string };
    if (!res.ok || !data.customer) {
      return { ok: false, error: data.error || "Registration failed" };
    }
    setCustomer(data.customer);
    return { ok: true };
  };

  const logout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setCustomer(null);
  };

  return (
    <AuthContext.Provider
      value={{ customer, isAuthLoading, refreshSession, login, register, logout }}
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
