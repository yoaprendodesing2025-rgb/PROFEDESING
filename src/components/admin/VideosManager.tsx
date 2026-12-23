"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Clapperboard,
  Eye,
  ExternalLink,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { youtubeThumbnail, youtubeWatchUrl } from "@/lib/youtube";
import { formatDate } from "@/lib/subscription";

interface AdminVideo {
  id: number;
  title: string;
  description: string;
  youtubeId: string;
  category: string;
  isActive: boolean;
  views: number;
  createdAt: string;
}

export default function VideosManager() {
  const [videos, setVideos] = useState<AdminVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const fetchVideos = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/videos");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al cargar videos");
      setVideos(data.videos);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexion");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, youtubeUrl, category, description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al agregar video");
      setVideos((prev) => [data.video, ...prev]);
      setTitle("");
      setYoutubeUrl("");
      setCategory("");
      setDescription("");
      setSuccess("Video agregado correctamente. Ya es visible para los usuarios con suscripcion activa.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexion");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleActive(video: AdminVideo) {
    setBusyId(video.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/videos/${video.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !video.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al actualizar");
      setVideos((prev) => prev.map((v) => (v.id === video.id ? data.video : v)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexion");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteVideo(video: AdminVideo) {
    if (!window.confirm(`¿Eliminar el video "${video.title}"?`)) return;
    setBusyId(video.id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/videos/${video.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al eliminar");
      setVideos((prev) => prev.filter((v) => v.id !== video.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexion");
    } finally {
      setBusyId(null);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2.5 px-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30";

  return (
    <div className="space-y-8">
      {/* Formulario para agregar video */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-zinc-800 bg-panel p-5"
      >
        <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
          <Plus className="h-5 w-5 text-brand" /> Agregar video de YouTube
        </h3>

        {error && (
          <div className="mb-4 rounded-lg border border-red-900 bg-red-950/50 px-3 py-2.5 text-sm text-red-300">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-lg border border-emerald-900 bg-emerald-950/50 px-3 py-2.5 text-sm text-emerald-300">
            {success}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">
              Titulo del video
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Pelicula completa en HD"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">
              Enlace de YouTube
            </label>
            <input
              required
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... o youtu.be/..."
              className={inputClass}
            />
            <p className="mt-1 text-xs text-zinc-500">
              Puedes subir el video como <strong>no listado</strong> en YouTube y
              pegar el enlace aqui. Solo los miembros registrados podran verlo.
            </p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">
              Categoria
            </label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Ej: Peliculas, Series, Documentales"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">
              Descripcion
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripcion breve del contenido"
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {submitting ? "Agregando..." : "Agregar video"}
        </button>
      </form>

      {/* Lista de videos */}
      <div>
        <h3 className="mb-4 text-base font-semibold text-white">
          Videos publicados ({videos.length})
        </h3>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-zinc-400">
            <Loader2 className="h-5 w-5 animate-spin" /> Cargando videos...
          </div>
        ) : videos.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-zinc-800 py-16 text-center">
            <Clapperboard className="h-10 w-10 text-zinc-600" />
            <p className="text-sm text-zinc-400">
              Aun no hay videos. Agrega el primero con el formulario de arriba.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-zinc-800">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-panel text-xs uppercase tracking-wide text-zinc-500">
                  <th className="px-4 py-3 font-semibold">Video</th>
                  <th className="px-4 py-3 font-semibold">Categoria</th>
                  <th className="px-4 py-3 font-semibold">Vistas</th>
                  <th className="px-4 py-3 font-semibold">Visible</th>
                  <th className="px-4 py-3 font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {videos.map((video) => {
                  const busy = busyId === video.id;
                  return (
                    <tr
                      key={video.id}
                      className="border-b border-zinc-800/70 align-middle transition hover:bg-panel/60"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={youtubeThumbnail(video.youtubeId)}
                            alt={video.title}
                            className="h-12 w-20 shrink-0 rounded-md object-cover"
                            loading="lazy"
                          />
                          <div>
                            <p className="max-w-xs truncate font-semibold text-white">
                              {video.title}
                            </p>
                            <p className="text-xs text-zinc-500">
                              Publicado el {formatDate(video.createdAt)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
                          {video.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-zinc-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Eye className="h-4 w-4 text-zinc-500" />
                          {video.views.toLocaleString("es-ES")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          disabled={busy}
                          onClick={() => toggleActive(video)}
                          className={`relative h-6 w-11 rounded-full transition disabled:opacity-50 ${
                            video.isActive ? "bg-brand" : "bg-zinc-700"
                          }`}
                          aria-label={video.isActive ? "Ocultar video" : "Mostrar video"}
                        >
                          <span
                            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
                              video.isActive ? "left-[22px]" : "left-0.5"
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={youtubeWatchUrl(video.youtubeId)}
                            target="_blank"
                            rel="noreferrer"
                            title="Ver en YouTube"
                            className="rounded-md border border-zinc-700 p-1.5 text-zinc-300 transition hover:border-zinc-400 hover:text-white"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                          <button
                            disabled={busy}
                            title="Eliminar video"
                            onClick={() => deleteVideo(video)}
                            className="rounded-md border border-zinc-700 p-1.5 text-zinc-300 transition hover:border-red-600 hover:text-red-400 disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
