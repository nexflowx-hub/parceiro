import { NextResponse } from "next/server";
import { buildCookieHeader } from "@/lib/admin-auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  // Clear the cookie by setting Max-Age=0 and an empty value.
  res.headers.set("Set-Cookie", buildCookieHeader("", 0));
  return res;
}
