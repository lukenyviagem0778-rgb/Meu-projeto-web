"use client";

import { useEffect, useMemo, type CSSProperties, type ReactNode } from "react";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useActiveMedia } from "@/contexts/ActiveMediaContext";
import { useMusicPlayer } from "@/contexts/MusicPlayerContext";
import { useVideoPlayer } from "@/contexts/VideoPlayerContext";
import { usePlayerUI } from "@/contexts/PlayerUIContext";
import { PlayPauseIcon } from "@/components/media/PlayPauseIcon";
import { YouTubePlayer } from "./YouTubePlayer";

function lockBodyScroll(locked: boolean) {
  if (typeof document === "undefined") return;
  document.body.style.overflow = locked ? "hidden" : "";
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function formatTime(sec: number) {
  const v = Number.isFinite(sec) ? sec : 0;
  const m = Math.floor(v / 60);
  const s = Math.floor(v % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function SortableRow({
  id,
  children,
  handle,
}: {
  id: string;
  children: ReactNode;
  handle: (p: { listeners: any; attributes: any }) => ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.75 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="group">
      {children}
      {handle({ listeners, attributes })}
    </div>
  );
}

export function FullscreenPlayerOverlay() {
  const { fullscreenOpen, closeFullscreen } = usePlayerUI();
  const activeMedia = useActiveMedia();
  const active = activeMedia?.active ?? null;
  const music = useMusicPlayer();
  const video = useVideoPlayer();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const model = useMemo(() => {
    if (active === "video") {
      return {
        kind: "video" as const,
        title: "Vídeo",
        subtitle: video.currentVideo
          ? `${video.currentVideo.title} — ${video.currentVideo.artist.stageName}`
          : "Sem vídeo",
        queue: video.queue,
        ids: video.queueIds,
        currentIndex: video.currentIndex,
        onPlayAt: video.playAt,
        onRemoveAt: video.removeAt,
        onMove: video.move,
        onPrev: video.playPrevious,
        onNext: video.playNextOrFetchAutoQueue,
        primaryText: (v: (typeof video.queue)[number]) => v.title,
        secondaryText: (v: (typeof video.queue)[number]) => v.artist.stageName,
      };
    }
    return {
      kind: "music" as const,
      title: "Música",
      subtitle: music.currentTrack
        ? `${music.currentTrack.title} — ${music.currentTrack.artist.stageName}`
        : "Sem música",
      queue: music.queue,
      ids: music.queueIds,
      currentIndex: music.currentIndex,
      onPlayAt: music.playAt,
      onRemoveAt: music.removeAt,
      onMove: music.move,
      onPrev: music.playPrevious,
      onNext: music.playNextOrFetchAutoQueue,
      primaryText: (t: (typeof music.queue)[number]) => t.title,
      secondaryText: (t: (typeof music.queue)[number]) => t.artist.stageName,
    };
  }, [
    active,
    music.currentIndex,
    music.currentTrack,
    music.playAt,
    music.playNextOrFetchAutoQueue,
    music.playPrevious,
    music.queue,
    music.queueIds,
    music.removeAt,
    music.move,
    video.currentIndex,
    video.currentVideo,
    video.playAt,
    video.playNextOrFetchAutoQueue,
    video.playPrevious,
    video.queue,
    video.queueIds,
    video.removeAt,
    video.move,
  ]);

  useEffect(() => lockBodyScroll(fullscreenOpen), [fullscreenOpen]);

  useEffect(() => {
    if (!fullscreenOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeFullscreen();
      if (e.key === "ArrowLeft") model.onPrev();
      if (e.key === "ArrowRight") model.onNext();
      if (e.key === " " && model.kind === "music") {
        e.preventDefault();
        music.togglePlay();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullscreenOpen, closeFullscreen, model, music]);

  if (!fullscreenOpen) return null;

  const hasItems = model.queue.length > 0;
  const currentItem = model.queue[model.currentIndex] ?? null;

  const onDragEnd = (event: DragEndEvent) => {
    const { active: a, over } = event;
    if (!over) return;
    if (a.id === over.id) return;
    const fromIndex = model.ids.indexOf(String(a.id));
    const toIndex = model.ids.indexOf(String(over.id));
    if (fromIndex < 0 || toIndex < 0) return;
    model.onMove(fromIndex, toIndex);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xl">
      <div className="absolute inset-0" />

      <div className="relative mx-auto flex h-full w-full max-w-6xl flex-col px-4 py-4 md:px-6 md:py-6">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wide text-white/60">
              Tela cheia — {model.title}
            </div>
            <div className="mt-1 truncate text-lg font-semibold text-white">
              {model.subtitle}
            </div>
          </div>
          <button
            type="button"
            onClick={closeFullscreen}
            className="grid size-10 place-items-center rounded-full border border-white/10 text-white/80 transition hover:bg-white/10 hover:text-white"
            aria-label="Sair da tela cheia"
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
        </header>

        <div className="mt-4 grid flex-1 grid-cols-1 gap-4 overflow-hidden md:grid-cols-[1.2fr_0.8fr]">
          <section className="flex min-h-0 flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/40 p-4">
            {model.kind === "video" ? (
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
                <YouTubePlayer
                  youtubeId={video.youtubeId}
                  playing={video.playing}
                  onEnded={video.playNextOrFetchAutoQueue}
                  startSeconds={video.videoCurrentTime}
                  onTimeUpdate={video.setVideoCurrentTime}
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <div className="size-24 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-black">
                  {currentItem && (currentItem as any).coverUrl ? (
                    <img
                      src={(currentItem as any).coverUrl as string}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-white/30">
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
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
                  <div className="truncate text-base font-semibold text-white">
                    {music.currentTrack?.title ?? "—"}
                  </div>
                  <div className="truncate text-sm text-white/60">
                    {music.currentTrack?.artist.stageName ?? "—"}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={model.onPrev}
                className="grid size-10 place-items-center rounded-full border border-white/10 text-white/80 transition hover:bg-white/10 hover:text-white"
                aria-label="Anterior"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                </svg>
              </button>

              {model.kind === "music" ? (
                <button
                  type="button"
                  onClick={music.togglePlay}
                  className="flex size-12 items-center justify-center rounded-full bg-white text-black transition hover:bg-white/90"
                  aria-label={music.playing ? "Pausar" : "Reproduzir"}
                >
                  <PlayPauseIcon playing={music.playing} size="md" />
                </button>
              ) : null}

              <button
                type="button"
                onClick={model.onNext}
                className="grid size-10 place-items-center rounded-full border border-white/10 text-white/80 transition hover:bg-white/10 hover:text-white"
                aria-label="Próximo"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M6 18l8.5-6L6 6v12zm2.5-6l4 2.7V9.3l-4 2.7zM16 6v12h2V6h-2z" />
                </svg>
              </button>
            </div>

            {model.kind === "music" ? (
              <div className="mt-4">
                <div className="flex items-center gap-3 text-[11px] text-white/55">
                  <span className="w-10 text-right">{formatTime(music.currentTime)}</span>
                  <input
                    type="range"
                    min={0}
                    max={music.duration || 100}
                    step={0.1}
                    value={music.currentTime}
                    onChange={(e) => {
                      const time = Number.parseFloat(e.target.value);
                      window.dispatchEvent(
                        new CustomEvent("apathany:music:seek", { detail: { time } })
                      );
                    }}
                    aria-label="Progresso"
                    className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-white [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                  />
                  <span className="w-10">{formatTime(music.duration)}</span>
                </div>
              </div>
            ) : null}

            <div className="mt-auto pt-4 text-xs text-white/50">
              Atalhos: <span className="text-white/70">ESC</span> fecha,{" "}
              <span className="text-white/70">←/→</span> anterior/próximo
              {model.kind === "music" ? (
                <>
                  , <span className="text-white/70">Espaço</span> play/pause
                </>
              ) : null}
              .
            </div>
          </section>

          <aside className="flex min-h-0 flex-col overflow-hidden rounded-3xl border border-white/10 bg-black/40 p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-white">Fila</div>
              <div className="text-xs text-white/55">
                {hasItems ? `${model.queue.length} item(ns)` : "Sem itens"}
              </div>
            </div>

            <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
              {!hasItems ? (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/65">
                  Sem itens na fila.
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={onDragEnd}
                >
                  <SortableContext items={model.ids} strategy={verticalListSortingStrategy}>
                    <div className="space-y-2">
                      {model.queue.map((item, idx) => {
                        const rowId = model.ids[idx]!;
                        const isCurrent = idx === model.currentIndex;
                        return (
                          <SortableRow
                            key={rowId}
                            id={rowId}
                            handle={({ listeners, attributes }) => (
                              <button
                                type="button"
                                className="absolute right-2 top-1/2 -translate-y-1/2 grid size-9 cursor-grab place-items-center rounded-full text-white/45 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 active:cursor-grabbing"
                                aria-label="Arrastar para reordenar"
                                title="Reordenar"
                                {...attributes}
                                {...listeners}
                              >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                                  <path d="M10 6h10v2H10V6zM4 6h4v2H4V6zm6 5h10v2H10v-2zM4 11h4v2H4v-2zm6 5h10v2H10v-2zM4 16h4v2H4v-2z" />
                                </svg>
                              </button>
                            )}
                          >
                            <div
                              className={cx(
                                "relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2.5 pr-12 transition",
                                isCurrent && "border-white/25 bg-white/10"
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => model.onPlayAt(idx)}
                                className="min-w-0 flex-1 text-left"
                                aria-label={
                                  isCurrent ? "Reproduzindo agora" : "Reproduzir este item"
                                }
                              >
                                <div className="truncate text-sm font-semibold text-white">
                                  {model.primaryText(item as any)}
                                </div>
                                <div className="truncate text-xs text-white/55">
                                  {model.secondaryText(item as any)}
                                </div>
                              </button>
                              <button
                                type="button"
                                onClick={() => model.onRemoveAt(idx)}
                                className="grid size-9 place-items-center rounded-full text-white/55 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100"
                                aria-label="Remover da fila"
                                title="Remover"
                              >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                                  <path
                                    d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </button>
                            </div>
                          </SortableRow>
                        );
                      })}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

