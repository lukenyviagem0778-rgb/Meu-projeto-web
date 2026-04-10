"use client";

import { useRef, useState, useEffect } from "react";
import { PlayPauseIcon } from "@/components/media/PlayPauseIcon";

interface AudioPlayerProps {
  audioUrl: string;
  title: string;
  trackId?: string;
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function AudioPlayer({ audioUrl, title, trackId }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
      if (trackId) {
        fetch(`/api/track/${trackId}/play`, {
          method: "POST",
          credentials: "include",
        }).catch(() => {});
      }
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, [audioUrl, trackId]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = volume;
  }, [volume]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
      if (trackId) {
        fetch(`/api/track/${trackId}/recently-played`, {
          method: "POST",
          credentials: "include",
        }).catch(() => {});
      }
    }
    setPlaying(!playing);
  };

  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    const val = parseFloat(e.target.value);
    if (audio) {
      audio.currentTime = val;
      setCurrentTime(val);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4 backdrop-blur-xl">
      <audio ref={audioRef} src={audioUrl} preload="metadata" />
      <div className="flex items-center gap-4">
        <button
          onClick={togglePlay}
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-ap-primary text-ap-text-primary shadow-ap-primary transition hover:bg-ap-primary-hover hover:brightness-110"
          aria-label={playing ? "Pausar" : "Reproduzir"}
        >
          <PlayPauseIcon playing={playing} size="lg" />
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold text-white">{title}</div>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-xs text-white/50">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={currentTime}
              onChange={seek}
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-ap-primary [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ap-primary"
            />
            <span className="text-xs text-white/50">
              {formatTime(duration)}
            </span>
          </div>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-white/50"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07" />
          </svg>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="h-1.5 w-20 cursor-pointer appearance-none rounded-full bg-white/20 accent-ap-primary [&::-webkit-slider-thumb]:size-2.5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-ap-primary"
          />
        </div>
      </div>
    </div>
  );
}
