import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { isAdmin, unauthorizedResponse } from "@/lib/admin-auth";
import { SCORE_META, type ScoreLevel } from "@/lib/constants";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAdmin(request)) return unauthorizedResponse();

  const { id } = await params;

  try {
    const application = await db.application.findUnique({
      where: { id },
      include: {
        documents: { orderBy: { createdAt: "asc" } },
        conversations: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!application) {
      return NextResponse.json(
        { ok: false, error: "Candidatura não encontrada" },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true, application });
  } catch (err) {
    console.error("[admin/applications/[id] GET] error", err);
    return NextResponse.json(
      { ok: false, error: "Erro ao carregar candidatura" },
      { status: 500 },
    );
  }
}

const VALID_STATUSES = new Set<string>([
  "Novo",
  "Qualificação",
  "Reunião",
  "Documentação",
  "Aprovado",
  "Onboarding",
  "Rejeitado",
]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isAdmin(request)) return unauthorizedResponse();

  const { id } = await params;

  let body: { status?: string; score?: string } = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Pedido inválido" },
      { status: 400 },
    );
  }

  const data: Prisma.ApplicationUpdateInput = {};

  if (body.status !== undefined) {
    if (!VALID_STATUSES.has(body.status)) {
      return NextResponse.json(
        { ok: false, error: "Estado inválido" },
        { status: 400 },
      );
    }
    data.status = body.status;
  }

  if (body.score !== undefined) {
    if (!(body.score in SCORE_META)) {
      return NextResponse.json(
        { ok: false, error: "Score inválido" },
        { status: 400 },
      );
    }
    data.score = body.score as ScoreLevel;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json(
      { ok: false, error: "Nada para atualizar" },
      { status: 400 },
    );
  }

  try {
    const application = await db.application.update({
      where: { id },
      data,
      include: {
        documents: { orderBy: { createdAt: "asc" } },
        conversations: { orderBy: { createdAt: "asc" } },
      },
    });
    return NextResponse.json({ ok: true, application });
  } catch (err) {
    console.error("[admin/applications/[id] PATCH] error", err);
    return NextResponse.json(
      { ok: false, error: "Erro ao atualizar candidatura" },
      { status: 500 },
    );
  }
}
