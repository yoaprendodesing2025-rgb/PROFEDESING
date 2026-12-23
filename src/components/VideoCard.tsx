import Link from "next/link";
import { Eye, Play } from "lucide-react";
import type { Video } from "@/db/schema";
import { youtubeThumbnail } from "@/lib/youtube";

export default function VideoCard({ video }: { video: Video }) {
  return (
    <Link
      href={`/watch/${video.id}`}
      className="group overflow-hidden rounded-xl border border-zinc-800 bg-panel transition hover:border-zinc-600 hover:bg-panel-2 animate-fade-up"
    >
      <div className="relative aspect-video overflow-hidden bg-zinc-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={youtubeThumbnail(video.youtubeId)}
          alt={video.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/40">
          <span className="flex h-12 w-12 scale-75 items-center justify-center rounded-full bg-brand opacity-0 transition duration-300 group-hover:scale-100 group-hover:opacity-100">
            <Play className="ml-0.5 h-6 w-6 fill-white text-white" />
          </span>
        </div>
        <span className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-200">
          {video.category}
        </span>
      </div>
      <div className="p-3.5">
        <h3 className="line-clamp-2 text-sm font-semibold text-white group-hover:text-brand">
          {video.title}
        </h3>
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-500">
          <Eye className="h-3.5 w-3.5" />
          <span>{video.views.toLocaleString("es-ES")} vistas</span>
        </div>
      </div>
    </Link>
  );
}
