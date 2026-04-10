"use client";

import { useMemo, type CSSProperties, type ReactNode } from "react";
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

function formatQueueTitle(active: "music" | "video" | null) {
  if (active === "music") return "Fila de músicas";
  if (active === "video") return "Fila de vídeos";
  return "Fila";
}

const QUEUE_SOURCE_DEFAULT = "Fila";

function SortableRow({
  id,
  children,
  handleProps,
}: {
  id: string;
  children: ReactNode;
  handleProps: (p: { listeners: unknown; attributes: unknown }) => ReactNode;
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

export function QueuePanel() {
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
        title: formatQueueTitle(active),
        queue: video.queue,
        ids: video.queueIds,
        currentIndex: video.currentIndex,
        onPlayAt: video.playAt,
        onRemoveAt: video.removeAt,
        onMove: video.move,
        renderLeading: (v: (typeof video.queue)[number], large?: boolean) => (
          <div
            className={`relative shrink-0 overflow-hidden rounded border border-ap-border-subtle bg-ap-bg-elevated ${
              large ? "aspect-video w-14" : "aspect-video w-10"
            }`}
          >
            {v.thumbnailUrl ? (
              <img
                src={v.thumbnailUrl}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-ap-text-faint">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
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
      renderLeading: (t: (typeof music.queue)[number], large?: boolean) => (
        <div
          className={`shrink-0 overflow-hidden rounded border border-ap-border-subtle bg-ap-bg-elevated ${
            large ? "size-14" : "size-10"
          }`}
        >
          {t.coverUrl ? (
            <img src={t.coverUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-ap-text-faint">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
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

  const hasItems = model.queue.length > 0;
  const currentItem = hasItems ? model.queue[model.currentIndex] : null;
  const nextItems = hasItems
    ? model.queue.slice(model.currentIndex + 1)
    : [];
  const nextIds = hasItems
    ? model.ids.slice(model.currentIndex + 1)
    : [];

  const onDragEnd = (event: DragEndEvent) => {
    const { active: a, over } = event;
    if (!over) return;
    if (a.id === over.id) return;
    const fromIndex = nextIds.indexOf(String(a.id));
    const toIndex = nextIds.indexOf(String(over.id));
    if (fromIndex < 0 || toIndex < 0) return;
    const actualFrom = model.currentIndex + 1 + fromIndex;
    const actualTo = model.currentIndex + 1 + toIndex;
    model.onMove(actualFrom, actualTo);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4">
        {!hasItems ? (
          <div className="rounded-2xl border border-ap-border-subtle bg-ap-bg-overlay p-4 text-sm text-ap-text-muted">
            Adicione itens à fila para ver a sequência aqui.
          </div>
        ) : (
          <div className="space-y-6">
            {/* Tocando agora - estilo Spotify */}
            <section>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ap-text-muted">
                Tocando agora
              </h3>
              <button
                type="button"
                onClick={() => model.onPlayAt(model.currentIndex)}
                className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition hover:bg-ap-bg-input"
                aria-label={
                  currentItem
                    ? `Reproduzindo: ${model.primaryText(currentItem as never)}`
                    : "Reproduzindo"
                }
              >
                <div className="shrink-0">
                  {currentItem && model.renderLeading(currentItem as never, true)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-ap-primary">
                    {currentItem ? model.primaryText(currentItem as never) : "—"}
                  </div>
                  <div className="truncate text-xs text-ap-text-muted">
                    {currentItem ? model.secondaryText(currentItem as never) : "—"}
                  </div>
                </div>
              </button>
            </section>

            {/* Próximas de - lista com drag-and-drop */}
            {nextItems.length > 0 && (
              <section>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-ap-text-muted">
                  Próximas de: {QUEUE_SOURCE_DEFAULT}
                </h3>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={onDragEnd}
                >
                  <SortableContext
                    items={nextIds}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-1">
                      {nextItems.map((item, idx) => {
                        const actualIdx = model.currentIndex + 1 + idx;
                        const rowId = nextIds[idx]!;
                        return (
                          <SortableRow
                            key={rowId}
                            id={rowId}
                            handleProps={({ listeners, attributes }) => (
                              <button
                                type="button"
                                className="ml-auto grid size-7 cursor-grab place-items-center rounded text-ap-text-muted opacity-0 transition hover:bg-ap-bg-input hover:text-ap-text-primary group-hover:opacity-100 active:cursor-grabbing"
                                aria-label="Arrastar para reordenar"
                                title="Reordenar"
                                {...(attributes as object)}
                                {...(listeners as object)}
                              >
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="currentColor"
                                  aria-hidden
                                >
                                  <path d="M10 6h10v2H10V6zM4 6h4v2H4V6zm6 5h10v2H10v-2zM4 11h4v2H4v-2zm6 5h10v2H10v-2zM4 16h4v2H4v-2z" />
                                </svg>
                              </button>
                            )}
                          >
                            <div className="group flex items-center gap-2 rounded-lg py-1.5 pr-1 transition hover:bg-ap-bg-input">
                              <button
                                type="button"
                                onClick={() => model.onPlayAt(actualIdx)}
                                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                aria-label={`Reproduzir: ${model.primaryText(item as never)}`}
                              >
                                {model.renderLeading(item as never)}
                                <div className="min-w-0 flex-1">
                                  <div className="truncate text-sm text-ap-text-primary">
                                    {model.primaryText(item as never)}
                                  </div>
                                  <div className="truncate text-xs text-ap-text-muted">
                                    {model.secondaryText(item as never)}
                                  </div>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => model.onRemoveAt(actualIdx)}
                                className="grid size-7 place-items-center rounded text-ap-text-muted opacity-0 transition hover:bg-ap-bg-input hover:text-ap-text-primary group-hover:opacity-100"
                                aria-label="Remover da fila"
                                title="Remover"
                              >
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  aria-hidden
                                >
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
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
