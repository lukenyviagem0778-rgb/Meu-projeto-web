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

function lockBodyScroll(locked: boolean) {
  if (typeof document === "undefined") return;
  if (locked) {
    document.body.style.overflow = "hidden";
  } else {
    document.body.style.overflow = "";
  }
}

function cx(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function formatQueueTitle(active: "music" | "video" | null) {
  if (active === "music") return "Fila de músicas";
  if (active === "video") return "Fila de vídeos";
  return "Fila";
}

function SortableRow({
  id,
  children,
  handleProps,
}: {
  id: string;
  children: ReactNode;
  handleProps: (p: { listeners: any; attributes: any }) => ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.7 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      {children}
      {handleProps({ listeners, attributes })}
    </div>
  );
}

export function PlayerQueueDrawer() {
  const activeMedia = useActiveMedia();
  const { queueOpen, closeQueue } = usePlayerUI();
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
        title: formatQueueTitle(active),
        queue: video.queue,
        ids: video.queueIds,
        currentIndex: video.currentIndex,
        onPlayAt: video.playAt,
        onRemoveAt: video.removeAt,
        onMove: video.move,
        renderLeading: (v: (typeof video.queue)[number]) => (
          <div className="relative aspect-video w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black">
            {v.thumbnailUrl ? (
              <img
                src={v.thumbnailUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-white/35">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            )}
          </div>
        ),
        primaryText: (v: (typeof video.queue)[number]) => v.title,
        secondaryText: (v: (typeof video.queue)[number]) => v.artist.stageName,
      };
    }

    return {
      kind: "music" as const,
      title: formatQueueTitle("music"),
      queue: music.queue,
      ids: music.queueIds,
      currentIndex: music.currentIndex,
      onPlayAt: music.playAt,
      onRemoveAt: music.removeAt,
      onMove: music.move,
      renderLeading: (t: (typeof music.queue)[number]) => (
        <div className="size-12 shrink-0 overflow-hidden rounded-lg border border-ap-border-subtle bg-ap-bg-elevated">
          {t.coverUrl ? (
            <img src={t.coverUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-ap-text-faint">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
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
      ),
      primaryText: (t: (typeof music.queue)[number]) => t.title,
      secondaryText: (t: (typeof music.queue)[number]) => t.artist.stageName,
    };
  }, [
    active,
    music.currentIndex,
    music.queue,
    music.queueIds,
    music.playAt,
    music.removeAt,
    music.move,
    video.currentIndex,
    video.queue,
    video.queueIds,
    video.playAt,
    video.removeAt,
    video.move,
  ]);

  useEffect(() => lockBodyScroll(queueOpen), [queueOpen]);

  useEffect(() => {
    if (!queueOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQueue();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [queueOpen, closeQueue]);

  if (!queueOpen) return null;

  const hasItems = model.queue.length > 0;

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
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        aria-label="Fechar fila"
        onClick={closeQueue}
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
      />

      <aside
        className={cx(
          "absolute right-0 top-0 h-full w-[min(420px,92vw)] border-l border-white/10 bg-black/92 text-white shadow-2xl",
          "flex flex-col"
        )}
        role="dialog"
        aria-modal="true"
        aria-label={model.title}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{model.title}</div>
            <div className="text-xs text-white/55">
              {hasItems ? `${model.queue.length} item(ns)` : "Sem itens"}
            </div>
          </div>
          <button
            type="button"
            onClick={closeQueue}
            className="grid size-9 place-items-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
            aria-label="Fechar"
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

        <div className="flex-1 overflow-y-auto p-3">
          {!hasItems ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/65">
              Adicione itens à fila para ver a sequência aqui.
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
                    const isCurrent = idx === model.currentIndex;
                    const rowId = model.ids[idx]!;
                    return (
                      <SortableRow
                        key={rowId}
                        id={rowId}
                        handleProps={({ listeners, attributes }) => (
                          <button
                            type="button"
                            className="ml-auto grid size-9 cursor-grab place-items-center rounded-full text-white/55 opacity-0 transition hover:bg-white/10 hover:text-white group-hover:opacity-100 active:cursor-grabbing"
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
                            "group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2.5 transition",
                            isCurrent && "border-white/25 bg-white/10"
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => model.onPlayAt(idx)}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                            aria-label={
                              isCurrent ? "Reproduzindo agora" : "Reproduzir este item"
                            }
                          >
                            {model.renderLeading(item as any)}
                            <div className="min-w-0">
                              <div className="truncate text-sm font-semibold">
                                {model.primaryText(item as any)}
                              </div>
                              <div className="truncate text-xs text-white/55">
                                {model.secondaryText(item as any)}
                              </div>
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

        <div className="border-t border-white/10 px-4 py-3 text-xs text-white/55">
          Dica: pressione <span className="text-white/80">ESC</span> para fechar.
        </div>
      </aside>
    </div>
  );
}

