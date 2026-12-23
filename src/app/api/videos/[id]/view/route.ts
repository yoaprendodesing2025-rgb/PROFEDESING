import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { videos } from "@/db/schema";
import { getSessionUser } from "@/lib/auth";
import { isSubscriptionActive } from "@/lib/subscription";

type Params = { params: Promise<{ id: string }> };

/** Registra una vista del video (solo usuarios con suscripcion activa). */
export async function POST(_request: Request, { params }: Params) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }
  if (user.role !== "admin" && !isSubscriptionActive(user)) {
    return NextResponse.json(
      { error: "Suscripcion no activa" },
      { status: 403 }
    );
  }

  const { id } = await params;
  const videoId = Number(id);
  if (!Number.isInteger(videoId)) {
    return NextResponse.json({ error: "ID invalido" }, { status: 400 });
  }

  const [updated] = await db
    .update(videos)
    .set({ views: sql`${videos.views} + 1` })
    .where(eq(videos.id, videoId))
    .returning({ views: videos.views });

  if (!updated) {
    return NextResponse.json(
      { error: "Video no encontrado" },
      { status: 404 }
    );
  }

  return NextResponse.json({ views: updated.views });
}
