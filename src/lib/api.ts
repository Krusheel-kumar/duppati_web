export const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");

export const CUSTOMER_TOKEN_KEY = "duppati_auth_token";
export const ADMIN_TOKEN_KEY = "duppati_admin_token";

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export async function apiFetch(
  path: string,
  init: RequestInit = {},
  authScope: "customer" | "admin" = "customer"
): Promise<Response> {
  const headers = new Headers(init.headers || {});
  if (typeof window !== "undefined") {
    const tokenKey = authScope === "admin" ? ADMIN_TOKEN_KEY : CUSTOMER_TOKEN_KEY;
    const token = localStorage.getItem(tokenKey);
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: "include",
  });
}
