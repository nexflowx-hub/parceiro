import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Helper to parse the id segment from the URL.
function getIdFromReq(req: Request): string | null {
  const url = new URL(req.url);
  const parts = url.pathname.split("/").filter(Boolean);
  // /api/applications/[id] -> ["api","applications",id]
  return parts[2] ?? null;
}

// GET /api/applications/[id]
// Return a single application including documents and conversations
// (ordered by createdAt asc).
export async function GET(req: Request) {
  const id = getIdFromReq(req);
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }
  try {
    const app = await db.application.findUnique({
      where: { id },
      include: {
        documents: { orderBy: { createdAt: "asc" } },
        conversations: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!app) {
      return NextResponse.json(
        { error: "Candidatura não encontrada." },
        { status: 404 }
      );
    }
    return NextResponse.json(app);
  } catch (err) {
    console.error("[applications/[id]/GET] error:", err);
    return NextResponse.json(
      { error: "Erro ao obter candidatura." },
      { status: 500 }
    );
  }
}

// PATCH /api/applications/[id]
// Update status and/or other fields. Returns the updated application.
export async function PATCH(req: Request) {
  const id = getIdFromReq(req);
  if (!id) {
    return NextResponse.json({ error: "ID inválido." }, { status: 400 });
  }
  try {
    const body = await req.json().catch(() => ({}));
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Payload inválido." }, { status: 400 });
    }

    // Build the update payload from whitelisted fields.
    const data: Record<string, string | null> = {};
    const stringFields = [
      "fullName",
      "email",
      "phone",
      "country",
      "city",
      "profileType",
      "experienceLevel",
      "objective",
      "legalStructure",
      "score",
      "status",
      "interests",
    ] as const;
    for (const f of stringFields) {
      if (typeof body[f] === "string") data[f] = body[f].trim();
    }
    // Nullable fields
    if (typeof body.linkedin === "string") data.linkedin = body.linkedin.trim();
    if (typeof body.website === "string") data.website = body.website.trim();

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "Nenhum campo válido para atualizar." },
        { status: 400 }
      );
    }

    const updated = await db.application.update({
      where: { id },
      data,
      include: {
        documents: { orderBy: { createdAt: "asc" } },
        conversations: { orderBy: { createdAt: "asc" } },
      },
    });
    return NextResponse.json(updated);
  } catch (err) {
    console.error("[applications/[id]/PATCH] error:", err);
    return NextResponse.json(
      { error: "Erro ao atualizar candidatura." },
      { status: 500 }
    );
  }
}
