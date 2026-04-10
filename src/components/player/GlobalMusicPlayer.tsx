"use client";

import { useRef, useEffect, useMemo, useState } from "react";
import { useActiveMedia } from "@/contexts/ActiveMediaContext";
import { useLayout } from "@/contexts/LayoutContext";
import { useMusicPlayer } from "@/contexts/MusicPlayerContext";
import { usePlayerUI } from "@/contexts/PlayerUIContext";
import { PlayPauseIcon } from "@/components/media/PlayPauseIcon";

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function GlobalMusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const activeMedia = useActiveMedia();
  const ui = usePlayerUI();
  const { rightSidebarCollapsed, toggleRightSidebar } = useLayout();
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const {
    currentTrack,
    playing,
    currentTime,
    duration,
    setProgress,
    setPlaying,
    togglePlay,
    playNextOrFetchAutoQueue,
    playPrevious,
  } = useMusicPlayer();

  useEffect(() => {
    try {
      const raw = localStorage.getItem("apathany:player:volume");
      if (raw) {
        const v = Number.parseFloat(raw);
        if (!Number.isNaN(v)) setVolume(Math.min(1, Math.max(0, v)));
      }
      const rawMuted = localStorage.getItem("apathany:player:muted");
      if (rawMuted) setIsMuted(rawMuted === "1");
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("apathany:player:volume", String(volume));
      localStorage.setItem("apathany:player:muted", isMuted ? "1" : "0");
    } catch {
      // ignore
    }
  }, [volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    audio.src = currentTrack.audioUrl;
    audio.load();
    setProgress(0, 0);
    // Registar como tocada recentemente (para Biblioteca > Recentes)
    fetch(`/api/track/${currentTrack.id}/recently-played`, {
      method: "POST",
      credentials: "include",
    }).catch(() => {});
  }, [currentTrack?.id, setProgress]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (activeMedia?.active === "video") {
      audio.pause();
      setPlaying(false);
    } else if (playing) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }, [playing, currentTrack?.id, setPlaying, activeMedia?.active]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.muted = isMuted;
  }, [volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTimeUpdate = () => setProgress(audio.currentTime, audio.duration);
    const onLoadedMetadata = () => setProgress(0, audio.duration);
    const onEnded = async () => {
      if (currentTrack?.id) {
        fetch(`/api/track/${currentTrack.id}/play`, {
          method: "POST",
          credentials: "include",
        }).catch(() => {});
      }
      playNextOrFetchAutoQueue();
    };
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, [currentTrack?.id, playNextOrFetchAutoQueue, setProgress]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onSeek = (e: Event) => {
      const ev = e as CustomEvent<{ time?: number }>;
      const time = ev?.detail?.time;
      if (typeof time !== "number" || Number.isNaN(time)) return;
      audio.currentTime = Math.max(0, Math.min(time, Number.isFinite(audio.duration) ? audio.duration : time));
      setProgress(audio.currentTime, audio.duration);
    };
    window.addEventListener("apathany:music:seek", onSeek as EventListener);
    return () => window.removeEventListener("apathany:music:seek", onSeek as EventListener);
  }, [setProgress]);

  const handlePrevious = () => {
    const audio = audioRef.current;
    if (currentTime > 3 && audio) {
      audio.currentTime = 0;
      setProgress(0, duration);
    } else {
      playPrevious();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    const val = parseFloat(e.target.value);
    if (audio) {
      audio.currentTime = val;
      setProgress(val, duration);
    }
  };

  const progressMax = duration || 100;
  const progressAria = useMemo(() => {
    const title = currentTrack?.title ?? "Faixa";
    const artist = currentTrack?.artist?.stageName ?? "Artista";
    return `Progresso: ${title} – ${artist}`;
  }, [currentTrack?.artist?.stageName, currentTrack?.title]);

  const handleToggleMute = () => setIsMuted((v) => !v);

  if (!currentTrack) return null;

  return (
    <>
      <audio ref={audioRef} preload="metadata" />
      <div className="group fixed bottom-0 left-0 right-0 z-30 border-t border-ap-border-subtle bg-ap-bg-overlay/95 backdrop-blur-xl">
        <div className="flex w-full items-center gap-3 px-4 py-2 md:gap-4 md:px-6">
          {/* Left: track info */}
          <div className="flex min-w-0 flex-1 items-center gap-2 md:gap-3">
            <div className="size-10 shrink-0 overflow-hidden rounded-md border border-ap-border-subtle bg-ap-bg-elevated md:rounded-lg">
              {currentTrack.coverUrl ? (
                <img
                  src={currentTrack.coverUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="text-ap-text-faint"
                    aria-hidden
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
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-ap-text-primary md:text-sm">
                {currentTrack.title}
              </div>
              <div className="truncate text-[11px] text-ap-text-muted md:text-xs">
                {currentTrack.artist.stageName}
              </div>
            </div>
          </div>

          {/* Center: controls + progress */}
          <div className="flex flex-[1.2] flex-col items-center gap-1.5 md:gap-2">
            <div className="flex items-center gap-1 md:gap-2">
              <button
                type="button"
                onClick={handlePrevious}
                className="grid size-8 place-items-center rounded-full text-ap-text-muted transition hover:bg-ap-bg-elevated hover:text-ap-text-primary md:size-9"
                aria-label="Anterior"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="flex size-9 items-center justify-center rounded-full bg-ap-primary text-ap-text-primary shadow-ap-primary transition hover:bg-ap-primary-hover md:size-10"
                aria-label={playing ? "Pausar" : "Reproduzir"}
              >
                <PlayPauseIcon playing={playing} size="md" />
              </button>
              <button
                type="button"
                onClick={() => playNextOrFetchAutoQueue()}
                className="grid size-8 place-items-center rounded-full text-ap-text-muted transition hover:bg-ap-bg-elevated hover:text-ap-text-primary md:size-9"
                aria-label="Próximo"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M6 18l8.5-6L6 6v12zm2.5-6l4 2.7V9.3l-4 2.7zM16 6v12h2V6h-2z" />
                </svg>
              </button>
            </div>

            <div className="flex w-full max-w-xl items-center gap-2 md:gap-3">
              <span className="w-8 text-right text-[10px] text-ap-text-faint md:w-10 md:text-[11px]">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={progressMax}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                aria-label={progressAria}
                className="h-0.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-ap-primary [&::-webkit-slider-thumb]:size-2 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ap-primary md:[&::-webkit-slider-thumb]:size-2.5"
              />
              <span className="w-8 text-[10px] text-ap-text-faint md:w-10 md:text-[11px]">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Right: queue, fullscreen, volume */}
          <div className="flex flex-1 items-center justify-end gap-1 md:gap-2">
            <button
              type="button"
              onClick={() => {
                const isOpening = !ui.queueOpen;
                ui.toggleQueue();
                if (isOpening && rightSidebarCollapsed) {
                  toggleRightSidebar();
                }
              }}
              className="grid size-8 place-items-center rounded-full text-ap-text-muted transition hover:bg-ap-bg-elevated hover:text-ap-text-primary md:size-9"
              aria-label={ui.queueOpen ? "Fechar fila" : "Abrir fila"}
              title="Fila"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h10v2H4v-2z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={ui.toggleFullscreen}
              className="grid size-8 place-items-center rounded-full text-ap-text-muted transition hover:bg-ap-bg-elevated hover:text-ap-text-primary md:size-9"
              aria-label="Tela cheia"
              title="Tela cheia"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className="hidden items-center gap-1.5 md:flex md:gap-2">
            <button
              type="button"
              onClick={handleToggleMute}
              className="grid size-8 place-items-center rounded-full text-ap-text-muted transition hover:bg-ap-bg-elevated hover:text-ap-text-primary md:size-9"
              aria-label={isMuted ? "Ativar som" : "Silenciar"}
            >
              {isMuted || volume === 0 ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M11 5L6 9H2v6h4l5 4V5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                  <path d="M23 9l-6 6M17 9l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M11 5L6 9H2v6h4l5 4V5z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                  <path d="M15.5 8.5a5 5 0 010 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d="M18.5 5.5a9 9 0 010 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                const v = Number.parseFloat(e.target.value);
                setVolume(v);
                if (v > 0) setIsMuted(false);
              }}
              aria-label="Volume"
              className="h-1 w-24 cursor-pointer appearance-none rounded-full bg-white/20 accent-ap-primary [&::-webkit-slider-thumb]:size-2 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ap-primary md:w-28 md:[&::-webkit-slider-thumb]:size-2.5"
            />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
