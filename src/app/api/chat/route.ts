import { NextResponse } from "next/server";
import { chatConsultant, type ConsultantMessage } from "@/lib/ai";
import { db } from "@/lib/db";

// Node runtime — z-ai-web-dev-sdk and Prisma are server-only.
export const runtime = "nodejs";

interface ChatRequestBody {
  messages?: ConsultantMessage[];
  message?: string;
  applicationId?: string | null;
}

/**
 * POST /api/chat
 * Body: { messages: ConsultantMessage[], message: string, applicationId?: string }
 * Returns: { reply: string }
 *
 * - Calls `chatConsultant` (server-only; isolates the AI provider — ready for
 *   OpenAI swap inside src/lib/ai.ts).
 * - Persists both the user message and assistant reply to the Conversation
 *   table (applicationId null for anonymous visitors). Persistence failures
 *   are non-fatal: the reply is still returned to the user.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as
      | ChatRequestBody
      | null;

    if (!body) {
      return NextResponse.json(
        { error: "Pedido inválido." },
        { status: 400 }
      );
    }

    const history: ConsultantMessage[] = Array.isArray(body.messages)
      ? body.messages
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string"
          )
          .map((m) => ({ role: m.role, content: m.content }))
      : [];

    const userMessage =
      typeof body.message === "string" ? body.message.trim() : "";

    if (!userMessage) {
      return NextResponse.json(
        { error: "Mensagem vazia." },
        { status: 400 }
      );
    }

    if (userMessage.length > 4000) {
      return NextResponse.json(
        { error: "Mensagem demasiado longa." },
        { status: 413 }
      );
    }

    // chatConsultant never throws — it falls back to a deterministic reply.
    const reply = await chatConsultant(history, userMessage);

    const applicationId =
      typeof body.applicationId === "string" &&
      body.applicationId.trim().length > 0
        ? body.applicationId.trim()
        : null;

    // Best-effort persistence. Do not block the response on DB errors.
    try {
      await db.conversation.createMany({
        data: [
          {
            applicationId,
            message: userMessage,
            sender: "user",
          },
          {
            applicationId,
            message: reply,
            sender: "assistant",
          },
        ],
      });
    } catch (dbErr) {
      console.error("[/api/chat] DB persist failed:", dbErr);
    }

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("[/api/chat] error:", err);
    return NextResponse.json(
      { error: "Não foi possível processar a mensagem." },
      { status: 500 }
    );
  }
}
