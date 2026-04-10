"use client";

import { useEffect } from "react";

interface VideoEmbedProps {
  videoId: string;
  youtubeId: string;
}

export function VideoEmbed({ videoId, youtubeId }: VideoEmbedProps) {
  useEffect(() => {
    fetch(`/api/video/${videoId}/view`, { method: "POST" }).catch(() => {});
  }, [videoId]);

  const embedUrl = `https://www.youtube.com/embed/${youtubeId}?autoplay=0`;

  return (
    <iframe
      src={embedUrl}
      title="Vídeo"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      className="h-full w-full"
    />
  );
}
