"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useLayout } from "@/contexts/LayoutContext";
import { usePlayerUI } from "@/contexts/PlayerUIContext";
import { QueuePanel } from "@/components/player/QueuePanel";
import { LibraryPanel } from "@/components/library/LibraryPanel";

interface RightSidebarContentProps {
  topTracks: Array<{
    id: string;
    title: string;
    coverUrl: string | null;
    playsCount: number;
    audioUrl: string;
    durationSec: number | null;
    artist: { stageName: string };
  }>;
}

export function RightSidebarContent({ topTracks }: RightSidebarContentProps) {
  const {
    rightSidebarCollapsed,
    rightSidebarMaximized,
    toggleRightSidebar,
    toggleRightSidebarMaximized,
  } = useLayout();
  const { queueOpen, closeQueue } = usePlayerUI();

  // Ao abrir a fila, expandir a sidebar direita se estiver colapsada
  useEffect(() => {
    if (queueOpen && rightSidebarCollapsed) {
      toggleRightSidebar();
    }
  }, [queueOpen, rightSidebarCollapsed, toggleRightSidebar]);

  // ESC para fechar a fila
  useEffect(() => {
    if (!queueOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQueue();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [queueOpen, closeQueue]);

  // Quando a fila está aberta, mostrar sempre a sidebar expandida com a fila
  if (queueOpen) {
    return (
      <aside
        className={`hidden min-h-0 flex-col overflow-hidden border-l border-ap-border-subtle bg-ap-bg-elevated pt-14 transition-[width] duration-200 ease-out lg:flex ${
          rightSidebarMaximized ? "w-full min-w-0 flex-1" : "w-72 shrink-0"
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-ap-border-subtle px-4 py-3">
            <h2 className="text-lg font-bold tracking-tight text-ap-text-primary">
              Fila
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleRightSidebarMaximized}
                className="rounded-lg p-2 text-ap-text-muted transition hover:bg-ap-bg-input hover:text-ap-text-primary"
                aria-label={rightSidebarMaximized ? "Reduzir" : "Maximizar"}
                title={rightSidebarMaximized ? "Reduzir" : "Maximizar"}
              >
                {rightSidebarMaximized ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M9 9V4H4v5M15 4h5v5M9 15v5H4v-5M15 15h5v-5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
              <button
                type="button"
                onClick={closeQueue}
                className="rounded-lg p-2 text-ap-text-muted transition hover:bg-ap-bg-input hover:text-ap-text-primary"
                aria-label="Fechar fila"
                title="Fechar"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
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
          <QueuePanel />
        </div>
      </aside>
    );
  }

  if (rightSidebarCollapsed) {
    return (
      <div className="hidden lg:flex">
        <button
          type="button"
          onClick={toggleRightSidebar}
          className="fixed right-0 top-1/2 z-20 -translate-y-1/2 rounded-l-lg border border-r-0 border-ap-border-subtle bg-ap-bg-elevated px-2 py-4 text-ap-text-muted transition hover:bg-ap-bg-input hover:text-ap-text-primary"
          aria-label="Abrir biblioteca"
          title="Sua Biblioteca"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden
          >
            <path
              d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h10v2H4v-2z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <aside
      className={`hidden min-h-0 flex-col overflow-hidden border-l border-ap-border-subtle bg-ap-bg-elevated pt-14 transition-[width] duration-200 ease-out lg:flex ${
        rightSidebarMaximized ? "w-full min-w-0 flex-1" : "w-72 shrink-0"
      }`}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-ap-border-subtle px-4 py-3">
          <div className="flex items-center gap-2">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              className="shrink-0 text-ap-secondary"
              aria-hidden
            >
              <path
                d="M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h10v2H4v-2z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <h2 className="text-lg font-bold tracking-tight text-ap-text-primary">
              Sua Biblioteca
            </h2>
          </div>
          <div className="flex items-center gap-1">
            <Link
              href="/playlists/new"
              className="rounded-lg p-2 text-ap-text-muted transition hover:bg-ap-bg-input hover:text-ap-text-primary"
              aria-label="Criar playlist"
              title="Criar playlist"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M12 5v14M5 12h14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </Link>
            <button
              type="button"
              onClick={toggleRightSidebarMaximized}
              className="rounded-lg p-2 text-ap-text-muted transition hover:bg-ap-bg-input hover:text-ap-text-primary"
              aria-label={rightSidebarMaximized ? "Reduzir" : "Maximizar"}
              title={rightSidebarMaximized ? "Reduzir" : "Maximizar"}
            >
              {rightSidebarMaximized ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M9 9V4H4v5M15 4h5v5M9 15v5H4v-5M15 15h5v-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3m0 18h3a2 2 0 002-2v-3M3 16v3a2 2 0 002 2h3"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
            <button
              type="button"
              onClick={toggleRightSidebar}
              className="rounded-lg p-2 text-ap-text-muted transition hover:bg-ap-bg-input hover:text-ap-text-primary"
              aria-label="Fechar barra lateral"
              title="Fechar"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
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
        <LibraryPanel />
      </div>
    </aside>
  );
}
