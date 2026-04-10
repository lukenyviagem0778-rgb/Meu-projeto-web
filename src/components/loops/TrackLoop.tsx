"use client";

import type { TrackItem } from "@/types/content";
import { ContentLoop } from "./ContentLoop";

export interface TrackLoopProps {
  items: TrackItem[];
  layout?: "grid" | "list" | "carousel";
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  listGap?: "sm" | "md" | "lg";
  emptyMessage?: string;
  itemClassName?: string;
}

export function TrackLoop({
  items,
  layout = "grid",
  columns = 4,
  listGap = "sm",
  emptyMessage = "Nenhuma música disponível.",
  itemClassName,
}: TrackLoopProps) {
  return (
    <ContentLoop
      items={items}
      contentType="track"
      layout={layout}
      columns={columns}
      listGap={listGap}
      emptyMessage={emptyMessage}
      itemClassName={itemClassName}
    />
  );
}
