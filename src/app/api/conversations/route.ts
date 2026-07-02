import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// Node runtime — Prisma is server-only.
export const runtime = "nodejs";

/**
 * GET /api/conversations?applicationId=<id>
 * Returns the AI consultant conversation history for a given application,
 * ordered oldest → newest. Used by the admin panel to review a candidate's
 * chat with the Consultor Virtual.
 *
 * Response: { conversations: Array<{ id, applicationId, message, sender, createdAt }> }
 */
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const applicationId = url.searchParams.get("applicationId");

    if (!applicationId || applicationId.trim().length === 0) {
      return NextResponse.json(
        { error: "Parâmetro applicationId é obrigatório." },
        { status: 400 }
      );
    }

    const conversations = await db.conversation.findMany({
      where: { applicationId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        applicationId: true,
        message: true,
        sender: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ conversations });
  } catch (err) {
    console.error("[/api/conversations] error:", err);
    return NextResponse.json(
      { error: "Não foi possível obter o histórico da conversa." },
      { status: 500 }
    );
  }
}
