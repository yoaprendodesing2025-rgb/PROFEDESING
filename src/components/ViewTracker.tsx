"use client";

import { useEffect, useRef } from "react";

/** Registra una vista del video una sola vez al abrir la pagina. */
export default function ViewTracker({ videoId }: { videoId: number }) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    fetch(`/api/videos/${videoId}/view`, { method: "POST" }).catch(() => {});
  }, [videoId]);

  return null;
}
