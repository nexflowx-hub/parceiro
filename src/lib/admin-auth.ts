import { NextResponse } from "next/server";

/**
 * Demo-grade admin auth (production would use Supabase Auth / NextAuth).
 * Password is read from ADMIN_PASSWORD env var (fallback "parceiros2024").
 */
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "parceiros2024";

export const ADMIN_COOKIE_NAME = "admin_token";
const SEVEN_DAYS_SECONDS = 60 * 60 * 24 * 7;

/**
 * A simple, deterministic token derived from the password.
 * NOT cryptographically secure — demo only.
 */
export function adminToken(): string {
  // base64 of password + fixed suffix — keeps it opaque to the naked eye.
  const raw = `${ADMIN_PASSWORD}:admin:parceiros2024`;
  if (typeof btoa !== "undefined") return btoa(raw);
  return Buffer.from(raw, "utf-8").toString("base64");
}

/** Parse the Cookie header from a Request and return a map of name→value. */
function parseCookies(request: Request): Record<string, string> {
  const header = request.headers.get("cookie") || "";
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    out[name] = value;
  }
  return out;
}

/** Returns true when the incoming request carries a valid admin_token cookie. */
export function isAdmin(request: Request): boolean {
  const cookies = parseCookies(request);
  const token = cookies[ADMIN_COOKIE_NAME];
  if (!token) return false;
  try {
    return token === adminToken();
  } catch {
    return false;
  }
}

/** Build a Set-Cookie header value for an authenticated session. */
export function buildCookieHeader(
  value: string,
  maxAge: number = SEVEN_DAYS_SECONDS,
): string {
  const parts = [
    `${ADMIN_COOKIE_NAME}=${value}`,
    "Path=/",
    `Max-Age=${maxAge}`,
    "HttpOnly",
    "SameSite=Lax",
  ];
  // Secure only in production (HTTPS) — sandbox serves HTTP.
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  return parts.join("; ");
}

/** 401 JSON response for protected endpoints. */
export function unauthorizedResponse() {
  return NextResponse.json({ ok: false, error: "Não autenticado" }, { status: 401 });
}
