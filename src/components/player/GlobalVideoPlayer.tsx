"use client";

import { useVideoPlayer } from "@/contexts/VideoPlayerContext";
import { useActiveMedia } from "@/contexts/ActiveMediaContext";
import { usePlayerUI } from "@/contexts/PlayerUIContext";
import { YouTubePlayer } from "./YouTubePlayer";

const VIDEO_PLAYER_HEIGHT_OFFSET = 80;

export function GlobalVideoPlayer() {
  const {
    currentVideo,
    youtubeId,
    playing,
    videoCurrentTime,
    setVideoCurrentTime,
    playNextOrFetchAutoQueue,
    playPrevious,
    close,
  } = useVideoPlayer();
  const activeMedia = useActiveMedia();
  const ui = usePlayerUI();
  const isActive = activeMedia?.active === "video";

  if (!currentVideo || !youtubeId || !isActive || ui.fullscreenOpen) return null;

  return (
    <div
      className="fixed z-40 flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/95 shadow-2xl backdrop-blur-xl"
      style={{
        bottom: VIDEO_PLAYER_HEIGHT_OFFSET,
        right: 16,
        width: 360,
        maxWidth: "calc(100vw - 32px)",
      }}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <YouTubePlayer
          youtubeId={youtubeId}
          playing={playing}
          onEnded={playNextOrFetchAutoQueue}
          startSeconds={videoCurrentTime}
          onTimeUpdate={setVideoCurrentTime}
          className="absolute inset-0 h-full w-full"
        />
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-black/60 px-3 py-2">
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-white">
            {currentVideo.title}
          </div>
          <div className="truncate text-xs text-white/60">
            {currentVideo.artist.stageName}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={ui.toggleQueue}
            className="grid size-8 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
            aria-label="Abrir fila"
            title="Fila"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h10v2H4v-2z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={ui.toggleFullscreen}
            className="grid size-8 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
            aria-label="Tela cheia"
            title="Tela cheia"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            onClick={playPrevious}
            className="grid size-8 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
            aria-label="Anterior"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => playNextOrFetchAutoQueue()}
            className="grid size-8 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
            aria-label="Próximo"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 18l8.5-6L6 6v12zm2.5-6l4 2.7V9.3l-4 2.7zM16 6v12h2V6h-2z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={close}
            className="grid size-8 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
            aria-label="Fechar"
            title="Fechar"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
