import { NextResponse } from "next/server";
import {
  ADMIN_PASSWORD,
  adminToken,
  buildCookieHeader,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  let body: { password?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Pedido inválido" },
      { status: 400 },
    );
  }

  const password = typeof body.password === "string" ? body.password : "";

  if (!password) {
    return NextResponse.json(
      { ok: false, error: "Palavra-passe obrigatória" },
      { status: 400 },
    );
  }

  if (password !== ADMIN_PASSWORD) {
    return NextResponse.json(
      { ok: false, error: "Palavra-passe incorreta" },
      { status: 401 },
    );
  }

  const token = adminToken();
  const res = NextResponse.json({ ok: true });
  res.headers.set("Set-Cookie", buildCookieHeader(token));
  return res;
}
