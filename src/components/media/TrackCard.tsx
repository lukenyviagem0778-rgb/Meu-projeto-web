"use client";

import Link from "next/link";
import { useState } from "react";
import { useMusicPlayer, type TrackForPlayer } from "@/contexts/MusicPlayerContext";
import { AddToPlaylistModal } from "@/components/playlist/AddToPlaylistModal";
import { ItemDropdown } from "./ItemDropdown";
import { PlayPauseIcon } from "./PlayPauseIcon";

interface TrackCardProps {
  track: TrackForPlayer & { playsCount?: number; genre?: { name: string } | null };
  layout?: "grid" | "horizontal";
}

function formatCompact(n: number) {
  return Intl.NumberFormat("pt-PT", { notation: "compact" }).format(n);
}

export function TrackCard({ track, layout = "grid" }: TrackCardProps) {
  const [addToPlaylistOpen, setAddToPlaylistOpen] = useState(false);
  const { playTrack, addToQueue, currentTrack, playing } = useMusicPlayer();
  const isCurrentTrack = currentTrack?.id === track.id;

  const handlePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    playTrack(track);
  };

  const trackForPlayer: TrackForPlayer = {
    id: track.id,
    title: track.title,
    audioUrl: track.audioUrl,
    coverUrl: track.coverUrl,
    durationSec: track.durationSec,
    artist: track.artist,
  };

  if (layout === "horizontal") {
    return (
      <>
        <div className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-black/20 p-4 transition hover:bg-black/35">
          <Link
            href={`/track/${track.id}`}
            className="flex min-w-0 flex-1 items-center gap-4"
          >
            <div
              className="relative size-12 shrink-0 overflow-hidden rounded-xl"
              onClick={handlePlay}
            >
              {track.coverUrl ? (
                <img
                  src={track.coverUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-white/5" />
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={handlePlay}
                  className="flex size-10 items-center justify-center rounded-full bg-ap-primary text-white"
                  aria-label={isCurrentTrack && playing ? "Pausar" : "Reproduzir"}
                >
                  <PlayPauseIcon
                    playing={isCurrentTrack && playing}
                    size="md"
                  />
                </button>
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-white">{track.title}</div>
              <div className="text-sm text-white/55">{track.artist.stageName}</div>
            </div>
          </Link>
          <ItemDropdown
            onAddToQueue={() => addToQueue(trackForPlayer)}
            onAddToPlaylist={() => setAddToPlaylistOpen(true)}
            sharePath={`/track/${track.id}`}
          />
        </div>
        <AddToPlaylistModal
          trackId={track.id}
          open={addToPlaylistOpen}
          onClose={() => setAddToPlaylistOpen(false)}
        />
      </>
    );
  }

  return (
    <>
      <Link
        href={`/track/${track.id}`}
        className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/20 transition hover:bg-black/35"
      >
        <div className="aspect-square overflow-hidden">
          {track.coverUrl ? (
            <img
              alt=""
              src={track.coverUrl}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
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
                  d="M9 18V5l12-2v13"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
            <button
              type="button"
              onClick={handlePlay}
              className="flex size-14 items-center justify-center rounded-full bg-ap-primary text-white transition hover:bg-ap-primary-hover"
              aria-label={isCurrentTrack && playing ? "Pausar" : "Reproduzir"}
            >
              <PlayPauseIcon
                playing={isCurrentTrack && playing}
                size="lg"
              />
            </button>
          </div>
        </div>
        <div className="relative p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold text-white">
                {track.title}
              </div>
              <div className="mt-1 truncate text-sm text-white/55">
                {track.artist.stageName}
              </div>
              <div className="mt-1 flex items-center gap-2 text-xs text-white/45">
                {track.genre?.name && <span>{track.genre.name}</span>}
                {track.playsCount != null && (
                  <>
                    {track.genre?.name && <span>·</span>}
                    <span>{formatCompact(track.playsCount)} toques</span>
                  </>
                )}
              </div>
            </div>
            <ItemDropdown
              onAddToQueue={() => addToQueue(trackForPlayer)}
              onAddToPlaylist={() => setAddToPlaylistOpen(true)}
              sharePath={`/track/${track.id}`}
            />
          </div>
        </div>
      </Link>
      <AddToPlaylistModal
        trackId={track.id}
        open={addToPlaylistOpen}
        onClose={() => setAddToPlaylistOpen(false)}
      />
    </>
  );
}
