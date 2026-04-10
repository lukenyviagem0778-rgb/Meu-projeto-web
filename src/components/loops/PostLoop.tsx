"use client";

import type { PostItem } from "@/types/content";
import { ContentLoop } from "./ContentLoop";

export interface PostLoopProps {
  items: PostItem[];
  layout?: "grid" | "list" | "carousel";
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  listGap?: "sm" | "md" | "lg";
  emptyMessage?: string;
  itemClassName?: string;
}

export function PostLoop({
  items,
  layout = "list",
  columns = 1,
  listGap = "lg",
  emptyMessage = "Nenhum post publicado.",
  itemClassName,
}: PostLoopProps) {
  return (
    <ContentLoop
      items={items}
      contentType="post"
      layout={layout}
      columns={columns}
      listGap={listGap}
      emptyMessage={emptyMessage}
      itemClassName={itemClassName}
    />
  );
}
