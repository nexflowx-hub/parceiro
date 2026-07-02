import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/applications
// Create a new partner application. The client computes the score (level)
// and sends it as `score`. If missing, default to "C".
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const country = typeof body.country === "string" ? body.country.trim() : "";
    const city = typeof body.city === "string" ? body.city.trim() : "";

    if (!fullName || !email || !phone || !country || !city) {
      return NextResponse.json(
        { error: "Campos obrigatórios em falta: nome, email, telefone, país e cidade." },
        { status: 400 }
      );
    }

    // Email format sanity check
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) {
      return NextResponse.json(
        { error: "O email fornecido não é válido." },
        { status: 400 }
      );
    }

    const profileType = typeof body.profileType === "string" ? body.profileType : "";
    const experienceLevel =
      typeof body.experienceLevel === "string" ? body.experienceLevel : "";
    const objective = typeof body.objective === "string" ? body.objective : "";
    const legalStructure =
      typeof body.legalStructure === "string" ? body.legalStructure : "";

    // interests is expected as a JSON-encoded string of a string array
    let interests = "[]";
    if (typeof body.interests === "string") {
      try {
        const parsed = JSON.parse(body.interests);
        if (Array.isArray(parsed)) {
          interests = JSON.stringify(parsed.filter((x) => typeof x === "string"));
        }
      } catch {
        interests = "[]";
      }
    } else if (Array.isArray(body.interests)) {
      interests = JSON.stringify(body.interests.filter((x) => typeof x === "string"));
    }

    const score =
      typeof body.score === "string" && body.score.trim() ? body.score.trim() : "C";
    const status =
      typeof body.status === "string" && body.status.trim() ? body.status.trim() : "Novo";

    const linkedin =
      typeof body.linkedin === "string" && body.linkedin.trim()
        ? body.linkedin.trim()
        : null;
    const website =
      typeof body.website === "string" && body.website.trim()
        ? body.website.trim()
        : null;

    // Optional documents array: [{ fileType, fileUrl }]
    const documents =
      Array.isArray(body.documents) && body.documents.length > 0
        ? body.documents
            .filter(
              (d: { fileType?: string; fileUrl?: string }) =>
                d && typeof d.fileUrl === "string" && typeof d.fileType === "string"
            )
            .map((d: { fileType: string; fileUrl: string; name?: string }) => ({
              fileType: d.fileType,
              fileUrl: d.fileUrl,
            }))
        : undefined;

    const created = await db.application.create({
      data: {
        fullName,
        email,
        phone,
        country,
        city,
        linkedin,
        website,
        profileType,
        experienceLevel,
        interests,
        objective,
        legalStructure,
        score,
        status,
        ...(documents ? { documents: { create: documents } } : {}),
      },
      include: { documents: true },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    console.error("[applications/POST] error:", err);
    return NextResponse.json(
      { error: "Erro ao submeter candidatura. Tente novamente." },
      { status: 500 }
    );
  }
}

// GET /api/applications
// List all applications, newest first, with document count.
export async function GET() {
  try {
    const apps = await db.application.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { documents: true } } },
    });
    return NextResponse.json(apps);
  } catch (err) {
    console.error("[applications/GET] error:", err);
    return NextResponse.json(
      { error: "Erro ao listar candidaturas." },
      { status: 500 }
    );
  }
}
