import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { videos } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { extractYoutubeId } from "@/lib/youtube";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { id } = await params;
  const videoId = Number(id);
  if (!Number.isInteger(videoId)) {
    return NextResponse.json({ error: "ID invalido" }, { status: 400 });
  }

  const body = await request.json();
  const updates: Partial<typeof videos.$inferInsert> = {};

  if (typeof body.isActive === "boolean") updates.isActive = body.isActive;
  if (typeof body.title === "string" && body.title.trim().length >= 3) {
    updates.title = body.title.trim();
  }
  if (typeof body.description === "string") {
    updates.description = body.description.trim();
  }
  if (typeof body.category === "string" && body.category.trim()) {
    updates.category = body.category.trim();
  }
  if (typeof body.youtubeUrl === "string" && body.youtubeUrl.trim()) {
    const youtubeId = extractYoutubeId(body.youtubeUrl);
    if (!youtubeId) {
      return NextResponse.json(
        { error: "No se reconocio el enlace de YouTube." },
        { status: 400 }
      );
    }
    updates.youtubeId = youtubeId;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No hay cambios validos para aplicar." },
      { status: 400 }
    );
  }

  const [updated] = await db
    .update(videos)
    .set(updates)
    .where(eq(videos.id, videoId))
    .returning();

  if (!updated) {
    return NextResponse.json(
      { error: "Video no encontrado" },
      { status: 404 }
    );
  }

  return NextResponse.json({ video: updated });
}

export async function DELETE(_request: Request, { params }: Params) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Acceso denegado" }, { status: 403 });
  }

  const { id } = await params;
  const videoId = Number(id);

  const deleted = await db
    .delete(videos)
    .where(eq(videos.id, videoId))
    .returning({ id: videos.id });

  if (deleted.length === 0) {
    return NextResponse.json(
      { error: "Video no encontrado" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
