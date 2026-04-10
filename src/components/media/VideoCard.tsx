"use client";

import Link from "next/link";
import { useVideoPlayer } from "@/contexts/VideoPlayerContext";
import { ItemDropdown } from "./ItemDropdown";
import { PlayPauseIcon } from "./PlayPauseIcon";

interface VideoCardProps {
  video: {
    id: string;
    title: string;
    thumbnailUrl: string | null;
    viewsCount: number;
    artist: { stageName: string };
    videoUrl: string;
  };
}

function formatCompact(n: number) {
  return Intl.NumberFormat("pt-PT", { notation: "compact" }).format(n);
}

export function VideoCard({ video }: VideoCardProps) {
  const { playVideo, addToQueue } = useVideoPlayer();
  const videoForPlayer = {
    id: video.id,
    title: video.title,
    videoUrl: video.videoUrl,
    thumbnailUrl: video.thumbnailUrl,
    artist: video.artist,
  };

  const handlePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    playVideo(videoForPlayer);
  };

  return (
    <Link
      href={`/video/${video.id}`}
      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/20 transition hover:bg-black/35"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {video.thumbnailUrl ? (
          <img
            alt=""
            src={video.thumbnailUrl}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] group-hover:brightness-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/10 to-white/5">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              className="text-white/30"
            >
              <path
                d="M8 5v14l11-7L8 5z"
                fill="currentColor"
              />
            </svg>
          </div>
        )}
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100"
          onClick={handlePlay}
        >
          <button
            type="button"
            className="flex size-14 items-center justify-center rounded-full border-2 border-white/80 bg-black/50 text-white transition hover:bg-black/70"
            aria-label="Reproduzir vídeo"
          >
            <PlayPauseIcon playing={false} size="lg" />
          </button>
        </div>
      </div>
      <div className="relative flex items-start justify-between gap-2 p-4">
        <div className="min-w-0 flex-1">
          <div className="line-clamp-2 font-semibold text-white">
            {video.title}
          </div>
          <div className="mt-1 text-sm text-white/55">
            {video.artist.stageName}
          </div>
          <div className="mt-1 text-xs text-white/45">
            {formatCompact(video.viewsCount)} visualizações
          </div>
        </div>
        <div onClick={(e) => e.preventDefault()}>
          <ItemDropdown
            onAddToQueue={() => addToQueue(videoForPlayer)}
            sharePath={`/video/${video.id}`}
          />
        </div>
      </div>
    </Link>
  );
}
