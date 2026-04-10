"use client";

import type {
  ContentType,
  TrackItem,
  VideoItem,
  PlaylistItem,
  PostItem,
} from "@/types/content";
import { TrackCard } from "@/components/media/TrackCard";
import { VideoCard } from "@/components/media/VideoCard";
import { PlaylistCard } from "@/components/media/PlaylistCard";
import { BlogPostCard } from "@/components/media/BlogPostCard";
import { ContentCarousel } from "./ContentCarousel";

type ContentItem = TrackItem | VideoItem | PlaylistItem | PostItem;

const LIST_GAP_CLASSES = {
  sm: "gap-2",
  md: "gap-4",
  lg: "gap-6",
} as const;

interface ContentLoopProps<T extends ContentItem> {
  items: T[];
  contentType: ContentType;
  layout?: "grid" | "list" | "carousel";
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  listGap?: keyof typeof LIST_GAP_CLASSES;
  emptyMessage?: string;
  itemClassName?: string;
}

const COLUMN_CLASSES: Record<1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: "grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  5: "sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5",
  6: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6",
};

export function ContentLoop<T extends ContentItem>({
  items,
  contentType,
  layout = "grid",
  columns = 4,
  listGap = "sm",
  emptyMessage = "Nenhum conteúdo disponível.",
  itemClassName,
}: ContentLoopProps<T>) {
  if (items.length === 0) {
    return (
      <div className="col-span-full rounded-2xl border border-white/10 bg-black/25 p-10 text-center text-white/65">
        {emptyMessage}
      </div>
    );
  }

  if (layout === "carousel") {
    return (
      <ContentCarousel
        items={items}
        contentType={contentType}
      />
    );
  }

  const isList = layout === "list";
  const cardLayout = isList ? "horizontal" : "grid";

  const gridGap = columns >= 5 ? "gap-6" : "gap-4";
  const containerClass = isList
    ? `flex flex-col ${LIST_GAP_CLASSES[listGap]}`
    : `grid ${gridGap} ${COLUMN_CLASSES[columns]}`;

  return (
    <div className={containerClass}>
      {items.map((item, index) => {
        const key = "id" in item ? item.id : index;
        const wrapperClass = itemClassName ?? "";

        switch (contentType) {
          case "track":
            return (
              <div key={key} className={wrapperClass || undefined}>
                <TrackCard track={item as TrackItem} layout={cardLayout} />
              </div>
            );
          case "video":
            return (
              <div key={key} className={wrapperClass || undefined}>
                <VideoCard video={item as VideoItem} />
              </div>
            );
          case "playlist":
            return (
              <div key={key} className={wrapperClass || undefined}>
                <PlaylistCard
                  playlist={item as PlaylistItem}
                  layout={cardLayout}
                />
              </div>
            );
          case "post":
            return (
              <div key={key} className={wrapperClass || undefined}>
                <BlogPostCard
                  post={item as PostItem}
                  layout={cardLayout}
                />
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
