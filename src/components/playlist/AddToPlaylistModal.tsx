"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface AddToPlaylistModalProps {
  trackId: string;
  open: boolean;
  onClose: () => void;
}

interface PlaylistItem {
  id: string;
  title: string;
}

export function AddToPlaylistModal({
  trackId,
  open,
  onClose,
}: AddToPlaylistModalProps) {
  const [playlists, setPlaylists] = useState<PlaylistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setUnauth(false);
    setLoading(true);
    fetch("/api/playlists", { credentials: "include" })
      .then(async (res) => {
        if (res.status === 401) {
          setUnauth(true);
          setPlaylists([]);
          return;
        }
        if (!res.ok) throw new Error("Erro ao carregar playlists");
        const data = await res.json();
        setPlaylists(data);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Erro"))
      .finally(() => setLoading(false));
  }, [open]);

  const handleAdd = async (playlistId: string) => {
    setAdding(playlistId);
    try {
      const res = await fetch(`/api/playlists/${playlistId}/tracks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId }),
        credentials: "include",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Erro ao adicionar");
      }
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao adicionar");
    } finally {
      setAdding(null);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/10 bg-black/90 p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-white">Adicionar à playlist</h2>

        {unauth ? (
          <p className="mt-4 text-sm text-white/70">
            Inicia sessão para adicionar músicas às tuas playlists.{" "}
            <Link href="/login" className="text-cyan-400 hover:underline">
              Entrar
            </Link>
          </p>
        ) : loading ? (
          <p className="mt-4 text-sm text-white/60">A carregar…</p>
        ) : error ? (
          <p className="mt-4 text-sm text-red-400">{error}</p>
        ) : playlists.length === 0 ? (
          <p className="mt-4 text-sm text-white/70">
            Ainda não tens playlists.{" "}
            <Link href="/playlists/new" className="text-cyan-400 hover:underline">
              Criar playlist
            </Link>
          </p>
        ) : (
          <ul className="mt-4 space-y-2">
            {playlists.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <span className="truncate text-white/90">{p.title}</span>
                <button
                  type="button"
                  onClick={() => handleAdd(p.id)}
                  disabled={adding !== null}
                  className="shrink-0 rounded-lg bg-ap-primary px-3 py-1.5 text-sm font-medium text-white transition hover:bg-ap-primary-hover disabled:opacity-50"
                >
                  {adding === p.id ? "A adicionar…" : "Adicionar"}
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex justify-between">
          <Link
            href="/playlists/new"
            className="text-sm text-cyan-400 hover:underline"
          >
            Nova playlist
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/80 transition hover:bg-white/10"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
