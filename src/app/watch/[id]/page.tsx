import { notFound, redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ArrowLeft, Eye, Tag } from "lucide-react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import VideoCard from "@/components/VideoCard";
import ViewTracker from "@/components/ViewTracker";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/db";
import { videos } from "@/db/schema";
import { isSubscriptionActive } from "@/lib/subscription";
import { youtubeEmbedUrl } from "@/lib/youtube";

type Params = { params: Promise<{ id: string }> };

export default async function WatchPage({ params }: Params) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  // Los usuarios normales necesitan suscripcion activa; el admin siempre entra.
  if (user.role !== "admin" && !isSubscriptionActive(user)) {
    redirect("/dashboard");
  }

  const { id } = await params;
  const videoId = Number(id);
  if (!Number.isInteger(videoId)) notFound();

  const rows = await db
    .select()
    .from(videos)
    .where(eq(videos.id, videoId))
    .limit(1);

  const video = rows[0];
  if (!video || (!video.isActive && user.role !== "admin")) notFound();

  const related = await db
    .select()
    .from(videos)
    .where(eq(videos.isActive, true))
    .orderBy(desc(videos.createdAt))
    .limit(9);

  const relatedOthers = related
    .filter((v) => v.id !== video.id)
    .slice(0, 8);

  return (
    <div className="min-h-screen">
      <Navbar user={user} />
      <ViewTracker videoId={video.id} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Link
          href="/dashboard"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al catalogo
        </Link>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 animate-fade-up">
            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-black">
              <div className="relative aspect-video w-full">
                <iframe
                  src={youtubeEmbedUrl(video.youtubeId)}
                  title={video.title}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>

            <div className="mt-5">
              <h1 className="text-2xl font-bold text-white">{video.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <Tag className="h-4 w-4" />
                  {video.category}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-4 w-4" />
                  {video.views.toLocaleString("es-ES")} vistas
                </span>
              </div>
              {video.description && (
                <p className="mt-4 whitespace-pre-line rounded-xl border border-zinc-800 bg-panel p-4 text-sm leading-relaxed text-zinc-300">
                  {video.description}
                </p>
              )}
            </div>
          </div>

          <aside className="animate-fade-up">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-zinc-400">
              Mas videos
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {relatedOthers.map((v) => (
                <VideoCard key={v.id} video={v} />
              ))}
              {relatedOthers.length === 0 && (
                <p className="text-sm text-zinc-500">
                  No hay mas videos por ahora.
                </p>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
