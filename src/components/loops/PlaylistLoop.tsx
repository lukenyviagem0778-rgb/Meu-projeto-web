"use client";

import type { PlaylistItem } from "@/types/content";
import { ContentLoop } from "./ContentLoop";

export interface PlaylistLoopProps {
  items: PlaylistItem[];
  layout?: "grid" | "list" | "carousel";
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  listGap?: "sm" | "md" | "lg";
  emptyMessage?: string;
  itemClassName?: string;
}

export function PlaylistLoop({
  items,
  layout = "grid",
  columns = 3,
  listGap = "sm",
  emptyMessage = "Nenhuma playlist disponível.",
  itemClassName,
}: PlaylistLoopProps) {
  return (
    <ContentLoop
      items={items}
      contentType="playlist"
      layout={layout}
      columns={columns}
      listGap={listGap}
      emptyMessage={emptyMessage}
      itemClassName={itemClassName}
    />
  );
}
