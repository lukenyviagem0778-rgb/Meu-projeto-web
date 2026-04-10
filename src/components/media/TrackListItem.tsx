"use client";

import Link from "next/link";
import { useMusicPlayer, type TrackForPlayer } from "@/contexts/MusicPlayerContext";
import { PlayPauseIcon } from "./PlayPauseIcon";

function formatCompact(n: number) {
  return Intl.NumberFormat("pt-PT", { notation: "compact" }).format(n);
}

interface TrackListItemProps {
  track: {
    id: string;
    title: string;
    coverUrl?: string | null;
    playsCount: number;
    audioUrl: string;
    durationSec?: number | null;
    artist: { stageName: string };
  };
  size?: "sm" | "md";
}

export function TrackListItem({
  track,
  size = "sm",
}: TrackListItemProps) {
  const { playTrack, currentTrack, playing } = useMusicPlayer();
  const isCurrentTrack = currentTrack?.id === track.id;

  const trackForPlayer: TrackForPlayer = {
    id: track.id,
    title: track.title,
    audioUrl: track.audioUrl,
    coverUrl: track.coverUrl,
    durationSec: track.durationSec,
    artist: track.artist,
  };

  const handlePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    playTrack(trackForPlayer);
  };

  const coverSize = size === "sm" ? "size-10" : "size-12";
  const playBtnSize = size === "sm" ? "size-8" : "size-10";
  const iconSize = size === "sm" ? "sm" : "md";

  return (
    <Link
      href={`/track/${track.id}`}
      className="group flex items-center gap-3 rounded-xl border border-ap-border-subtle bg-ap-bg-overlay p-2.5 transition hover:bg-ap-bg-input"
    >
      <div
        className={`relative ${coverSize} shrink-0 overflow-hidden rounded-lg bg-ap-bg-elevated`}
        onClick={handlePlay}
      >
        {track.coverUrl ? (
          <img
            alt=""
            src={track.coverUrl}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-xs font-bold text-ap-text-muted">
            #
          </span>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">
          <button
            type="button"
            onClick={handlePlay}
            className={`flex ${playBtnSize} items-center justify-center rounded-full bg-ap-primary text-ap-text-primary transition hover:bg-ap-primary-hover`}
            aria-label={isCurrentTrack && playing ? "Pausar" : "Reproduzir"}
          >
            <PlayPauseIcon
              playing={isCurrentTrack && playing}
              size={iconSize}
            />
          </button>
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div
          className={`truncate font-semibold text-ap-text-primary ${size === "sm" ? "text-xs" : "text-sm"}`}
        >
          {track.title}
        </div>
        <div
          className={`text-ap-text-faint ${size === "sm" ? "text-[11px]" : "text-xs"}`}
        >
          {formatCompact(track.playsCount)} toques
        </div>
      </div>
    </Link>
  );
}
