import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import fs from "node:fs/promises";
import path from "node:path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

const EXT_BY_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
  "text/plain": "txt",
  "text/csv": "csv",
  "application/zip": "zip",
};

// Document upload — saves to public/uploads/ (simulates Supabase Storage
// bucket "partner-documents" in dev). Swap for Supabase Storage in prod.
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const fileType = formData.get("fileType");

    if (!(file instanceof Blob)) {
      return NextResponse.json(
        { error: "Nenhum ficheiro recebido." },
        { status: 400 }
      );
    }
    if (typeof fileType !== "string" || !fileType) {
      return NextResponse.json(
        { error: "Tipo de ficheiro em falta." },
        { status: 400 }
      );
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "O ficheiro excede o tamanho máximo de 10 MB." },
        { status: 413 }
      );
    }

    await fs.mkdir(UPLOAD_DIR, { recursive: true });

    const ext =
      EXT_BY_MIME[file.type] ||
      (file.name.includes(".") ? file.name.split(".").pop() : "bin");
    const filename = `${randomUUID()}.${ext}`;
    const filepath = path.join(UPLOAD_DIR, filename);

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(filepath, buffer);

    const fileUrl = `/uploads/${filename}`;
    return NextResponse.json(
      { fileUrl, fileType, name: file.name || filename },
      { status: 201 }
    );
  } catch (error) {
    console.error("[upload] error:", error);
    return NextResponse.json(
      { error: "Não foi possível guardar o ficheiro." },
      { status: 500 }
    );
  }
}
