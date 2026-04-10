"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LibraryFilters } from "./LibraryFilters";
import { LibrarySortMenu, type LibrarySort } from "./LibrarySortMenu";

type LibraryFilter = "musicas" | "playlists" | "artists" | "albums";

interface LibraryItem {
  id: string;
  title: string;
  coverUrl?: string | null;
  type: "track" | "playlist" | "artist" | "album";
  tracksCount?: number;
  artist?: string;
}

interface LibraryResponse {
  tracks: LibraryItem[];
  playlists: LibraryItem[];
  artists: LibraryItem[];
  albums: LibraryItem[];
}

function getItems(res: LibraryResponse, filter: LibraryFilter): LibraryItem[] {
  if (filter === "musicas") return res.tracks;
  if (filter === "playlists") return res.playlists;
  if (filter === "artists") return res.artists;
  return res.albums;
}

function getItemLink(item: LibraryItem): string {
  if (item.type === "track") return `/track/${item.id}`;
  if (item.type === "playlist") return `/playlist/${item.id}`;
  if (item.type === "artist") return `/explorar?artist=${encodeURIComponent(item.id)}`;
  if (item.type === "album") return `/explorar?album=${encodeURIComponent(item.title)}`;
  return "/explorar";
}

function getItemSubtitle(item: LibraryItem): string {
  if (item.type === "playlist" && item.tracksCount !== undefined) {
    return `${item.tracksCount} músicas`;
  }
  if (item.type === "artist") return "Artista";
  if (item.type === "album" && item.artist) return item.artist;
  if (item.type === "track" && item.artist) return item.artist;
  return "";
}

export function LibraryPanel() {
  const [filter, setFilter] = useState<LibraryFilter>("musicas");
  const [sort, setSort] = useState<LibrarySort>("recent");
  const [data, setData] = useState<LibraryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    setLoading(true);
    setUnauth(false);
    fetch(`/api/library?filter=${filter}&sort=${sort}`, { credentials: "include" })
      .then(async (res) => {
        if (res.status === 401) {
          setUnauth(true);
          setData({ tracks: [], playlists: [], artists: [], albums: [] });
          return;
        }
        if (!res.ok) throw new Error("Erro ao carregar biblioteca");
        const json = await res.json();
        setData(json);
      })
      .catch(() => setData({ tracks: [], playlists: [], artists: [], albums: [] }))
      .finally(() => setLoading(false));
  }, [filter, sort]);

  const items = data ? getItems(data, filter) : [];
  const isArtistFilter = filter === "artists";

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="shrink-0 space-y-3 p-4">
        <LibraryFilters active={filter} onChange={setFilter} />
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            className="rounded-lg p-1.5 text-ap-text-muted transition hover:bg-ap-bg-input hover:text-ap-text-primary"
            aria-label="Pesquisar na biblioteca"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle
                cx="11"
                cy="11"
                r="7"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M20 20l-4-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <LibrarySortMenu sort={sort} onSortChange={setSort} />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        {unauth ? (
          <div className="rounded-2xl border border-ap-border-subtle bg-ap-bg-overlay p-6 text-center">
            <p className="text-sm text-ap-text-muted">
              Inicia sessão para ver a tua biblioteca.
            </p>
            <Link
              href="/login"
              className="mt-3 inline-block text-sm font-medium text-ap-primary hover:underline"
            >
              Entrar
            </Link>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-ap-primary border-t-transparent" />
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-ap-border-subtle bg-ap-bg-overlay p-6 text-center">
            <p className="text-sm text-ap-text-muted">
              {filter === "musicas" &&
                (sort === "recent"
                  ? "Nenhuma música tocada recentemente."
                  : "Nenhuma música na tua biblioteca.")}
              {filter === "playlists" && "Ainda não tens playlists."}
              {filter === "artists" && "Nenhum artista na tua biblioteca."}
              {filter === "albums" && "Nenhum álbum na tua biblioteca."}
            </p>
            {filter === "playlists" && (
              <Link
                href="/playlists/new"
                className="mt-3 inline-block text-sm font-medium text-ap-primary hover:underline"
              >
                Criar playlist
              </Link>
            )}
            {filter === "musicas" && (
              <Link
                href="/musicas"
                className="mt-3 inline-block text-sm font-medium text-ap-primary hover:underline"
              >
                Explorar músicas
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <Link
                key={`${item.type}-${item.id}`}
                href={getItemLink(item)}
                className="group flex items-center gap-3 rounded-lg p-2 transition hover:bg-ap-bg-input"
              >
                <div
                  className={`size-12 shrink-0 overflow-hidden border border-ap-border-subtle bg-ap-bg-elevated ${
                    isArtistFilter ? "rounded-full" : "rounded"
                  }`}
                >
                  {item.coverUrl ? (
                    <img
                      src={item.coverUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ap-primary-muted to-ap-secondary-muted">
                      {item.type === "playlist" && (
                        <svg
                          width="24"
                          height="24"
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
                      )}
                      {item.type === "artist" && (
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          className="text-ap-text-faint"
                          aria-hidden
                        >
                          <path
                            d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                      {item.type === "album" && (
                        <svg
                          width="24"
                          height="24"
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
                      )}
                      {item.type === "track" && (
                        <svg
                          width="24"
                          height="24"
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
                      )}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-ap-text-primary">
                    {item.title}
                  </div>
                  {getItemSubtitle(item) && (
                    <div className="truncate text-xs text-ap-text-muted">
                      {getItemSubtitle(item)}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
