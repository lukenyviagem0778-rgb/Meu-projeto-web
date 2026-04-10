"use client";

import { useEffect, useRef, useId } from "react";

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          videoId?: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onStateChange?: (event: { data: number }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayerInstance {
  loadVideoById?: (videoId: string, startSeconds?: number) => void;
  getCurrentTime?: () => number;
  playVideo?: () => void;
  pauseVideo?: () => void;
  destroy?: () => void;
}

const YT_PLAYER_STATE_ENDED = 0;

function loadYouTubeAPI(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();

  return new Promise((resolve) => {
    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (existing) {
      if (window.YT?.Player) {
        resolve();
        return;
      }
      const check = setInterval(() => {
        if (window.YT?.Player) {
          clearInterval(check);
          resolve();
        }
      }, 100);
      return;
    }

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevReady?.();
      resolve();
    };

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.appendChild(script);
  });
}

interface YouTubePlayerProps {
  youtubeId: string | null;
  playing: boolean;
  onEnded: () => void;
  startSeconds?: number;
  onTimeUpdate?: (currentTime: number) => void;
  className?: string;
}

const TIME_UPDATE_INTERVAL_MS = 1000;

export function YouTubePlayer({
  youtubeId,
  playing,
  onEnded,
  startSeconds = 0,
  onTimeUpdate,
  className = "",
}: YouTubePlayerProps) {
  const containerId = useId().replace(/:/g, "-");
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const onEndedRef = useRef(onEnded);
  const onTimeUpdateRef = useRef(onTimeUpdate);
  onEndedRef.current = onEnded;
  onTimeUpdateRef.current = onTimeUpdate;

  useEffect(() => {
    if (!youtubeId) return;

    let mounted = true;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    loadYouTubeAPI().then(() => {
      if (!mounted || !window.YT?.Player) return;

      const el = document.getElementById(containerId);
      if (!el) return;

      const playerVars: Record<string, number | string> = {
        autoplay: playing ? 1 : 0,
        controls: 1,
        enablejsapi: 1,
      };
      if (startSeconds > 0) {
        playerVars.start = startSeconds;
      }

      const player = new window.YT!.Player(containerId, {
        videoId: youtubeId,
        playerVars,
        events: {
          onStateChange: (event: { data: number }) => {
            if (event.data === YT_PLAYER_STATE_ENDED) {
              onEndedRef.current();
            }
          },
        },
      });
      playerRef.current = player;

      if (onTimeUpdateRef.current) {
        intervalId = setInterval(() => {
          if (!mounted) return;
          const t = player.getCurrentTime?.();
          if (typeof t === "number" && Number.isFinite(t)) {
            onTimeUpdateRef.current?.(t);
          }
        }, TIME_UPDATE_INTERVAL_MS);
      }
    });

    return () => {
      mounted = false;
      if (intervalId) clearInterval(intervalId);
      try {
        playerRef.current?.destroy?.();
      } catch {
        // ignore
      }
      playerRef.current = null;
    };
  }, [youtubeId, containerId, startSeconds]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    if (playing) {
      player.playVideo?.();
    } else {
      player.pauseVideo?.();
    }
  }, [playing]);

  if (!youtubeId) return null;

  return (
    <div
      id={containerId}
      className={className}
      style={{ position: "relative", width: "100%", height: "100%" }}
    />
  );
}
