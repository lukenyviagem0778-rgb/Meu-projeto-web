"use client";

import { useState, useRef, useEffect } from "react";

interface ItemDropdownProps {
  onAddToQueue?: () => void;
  onAddToPlaylist?: () => void;
  sharePath: string;
}

export function ItemDropdown({
  onAddToQueue,
  onAddToPlaylist,
  sharePath,
}: ItemDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const handleShare = async () => {
    setOpen(false);
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}${sharePath}`
        : sharePath;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "APATHANY",
          url,
        });
      } catch {
        await navigator.clipboard.writeText(url);
      }
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  return (
    <div
      className="relative"
      ref={ref}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="grid size-8 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
        aria-label="Mais opções"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="6" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
          <circle cx="12" cy="18" r="1.5" />
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-10 mt-1 w-48 rounded-xl border border-white/10 bg-black/95 py-1 shadow-xl backdrop-blur-xl">
          {onAddToQueue && (
            <button
              type="button"
              onClick={() => {
                onAddToQueue();
                setOpen(false);
              }}
              className="w-full px-3 py-2 text-left text-sm text-white/90 transition hover:bg-white/10"
            >
              Adicionar à fila
            </button>
          )}
          {onAddToPlaylist && (
            <button
              type="button"
              onClick={() => {
                onAddToPlaylist();
                setOpen(false);
              }}
              className="w-full px-3 py-2 text-left text-sm text-white/90 transition hover:bg-white/10"
            >
              Adicionar à playlist
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            className="w-full px-3 py-2 text-left text-sm text-white/90 transition hover:bg-white/10"
          >
            Partilhar
          </button>
        </div>
      )}
    </div>
  );
}
