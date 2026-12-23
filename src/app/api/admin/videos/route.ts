import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { videos } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { extractYoutubeId } from "@/lib/youtube";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const rows = await db
    .select()
    .from(videos)
    .orderBy(desc(videos.createdAt));

  return NextResponse.json({ videos: rows });
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const body = await request.json();
  const title = String(body.title ?? "").trim();
  const description = String(body.description ?? "").trim();
  const category = String(body.category ?? "").trim() || "General";
  const youtubeInput = String(body.youtubeUrl ?? body.youtubeId ?? "").trim();

  if (title.length < 3) {
    return NextResponse.json(
      { error: "El titulo debe tener al menos 3 caracteres." },
      { status: 400 }
    );
  }

  const youtubeId = extractYoutubeId(youtubeInput);
  if (!youtubeId) {
    return NextResponse.json(
      {
        error:
          "No se reconocio el enlace de YouTube. Pega la URL completa del video o su ID.",
      },
      { status: 400 }
    );
  }

  const [created] = await db
    .insert(videos)
    .values({
      title,
      description,
      category,
      youtubeId,
      isActive: true,
    })
    .returning();

  return NextResponse.json({ video: created }, { status: 201 });
}
