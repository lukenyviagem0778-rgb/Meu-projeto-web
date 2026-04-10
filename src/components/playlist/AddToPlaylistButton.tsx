"use client";

import { useState } from "react";
import { AddToPlaylistModal } from "./AddToPlaylistModal";

interface AddToPlaylistButtonProps {
  trackId: string;
  className?: string;
}

export function AddToPlaylistButton({
  trackId,
  className = "inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm text-white/80 transition hover:bg-black/30",
}: AddToPlaylistButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        Adicionar à playlist
      </button>
      <AddToPlaylistModal
        trackId={trackId}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
