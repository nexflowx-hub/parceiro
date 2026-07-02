import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { isAdmin, unauthorizedResponse } from "@/lib/admin-auth";

export async function GET(request: Request) {
  if (!isAdmin(request)) return unauthorizedResponse();

  const url = new URL(request.url);
  const score = url.searchParams.get("score"); // A+ | A | B | C | D
  const status = url.searchParams.get("status"); // Novo | Qualificação | ...
  const q = url.searchParams.get("q"); // search fullName/email
  const view = url.searchParams.get("view"); // "kanban"

  const where: Prisma.ApplicationWhereInput = {};

  if (view === "kanban") {
    // Kanban board excludes rejected applications.
    where.NOT = { status: "Rejeitado" };
  } else if (status && status !== "all") {
    where.status = status;
  }

  if (score && score !== "all") {
    where.score = score;
  }

  if (q && q.trim()) {
    const term = q.trim();
    where.OR = [
      { fullName: { contains: term } },
      { email: { contains: term } },
    ];
  }

  try {
    const applications = await db.application.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { documents: true },
    });
    return NextResponse.json({ ok: true, applications });
  } catch (err) {
    console.error("[admin/applications] error", err);
    return NextResponse.json(
      { ok: false, error: "Erro ao carregar candidaturas" },
      { status: 500 },
    );
  }
}
