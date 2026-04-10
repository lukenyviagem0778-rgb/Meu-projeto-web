"use client";

import type { VideoItem } from "@/types/content";
import { ContentLoop } from "./ContentLoop";

export interface VideoLoopProps {
  items: VideoItem[];
  layout?: "grid" | "list" | "carousel";
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  listGap?: "sm" | "md" | "lg";
  emptyMessage?: string;
  itemClassName?: string;
}

export function VideoLoop({
  items,
  layout = "grid",
  columns = 3,
  listGap = "sm",
  emptyMessage = "Nenhum vídeo disponível.",
  itemClassName,
}: VideoLoopProps) {
  return (
    <ContentLoop
      items={items}
      contentType="video"
      layout={layout}
      columns={columns}
      listGap={listGap}
      emptyMessage={emptyMessage}
      itemClassName={itemClassName}
    />
  );
}
