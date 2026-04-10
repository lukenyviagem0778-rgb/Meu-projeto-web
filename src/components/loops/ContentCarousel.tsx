"use client";

import { useRef } from "react";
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

type ContentItem = TrackItem | VideoItem | PlaylistItem | PostItem;

interface ContentCarouselProps<T extends ContentItem> {
  items: T[];
  contentType: ContentType;
  itemMinWidth?: string;
  gap?: string;
}

export function ContentCarousel<T extends ContentItem>({
  items,
  contentType,
  itemMinWidth = "min-w-[200px]",
  gap = "gap-4",
}: ContentCarouselProps<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "prev" | "next") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = el.clientWidth * 0.8;
    el.scrollBy({
      left: direction === "prev" ? -step : step,
      behavior: "smooth",
    });
  };

  const renderItem = (item: ContentItem, index: number) => {
    const key = "id" in item ? item.id : index;
    switch (contentType) {
      case "track":
        return (
          <div
            key={key}
            className={`shrink-0 snap-start ${itemMinWidth}`}
          >
            <TrackCard track={item as TrackItem} layout="grid" />
          </div>
        );
      case "video":
        return (
          <div
            key={key}
            className={`shrink-0 snap-start ${itemMinWidth}`}
          >
            <VideoCard video={item as VideoItem} />
          </div>
        );
      case "playlist":
        return (
          <div
            key={key}
            className={`shrink-0 snap-start ${itemMinWidth}`}
          >
            <PlaylistCard
              playlist={item as PlaylistItem}
              layout="grid"
            />
          </div>
        );
      case "post":
        return (
          <div
            key={key}
            className={`shrink-0 snap-start ${itemMinWidth}`}
          >
            <BlogPostCard post={item as PostItem} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="relative group/carousel">
      <button
        type="button"
        onClick={() => scroll("prev")}
        className="absolute left-0 top-1/2 z-10 -translate-y-1/2 -translate-x-2 rounded-full bg-black/60 p-2 text-white opacity-0 shadow-lg transition hover:bg-black/80 group-hover/carousel:opacity-100 md:-translate-x-4"
        aria-label="Anterior"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
        </svg>
      </button>

      <div
        ref={scrollRef}
        className={`flex overflow-x-auto scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${gap}`}
        style={{
          scrollSnapType: "x mandatory",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {items.map((item, index) => renderItem(item, index))}
      </div>

      <button
        type="button"
        onClick={() => scroll("next")}
        className="absolute right-0 top-1/2 z-10 -translate-y-1/2 translate-x-2 rounded-full bg-black/60 p-2 text-white opacity-0 shadow-lg transition hover:bg-black/80 group-hover/carousel:opacity-100 md:translate-x-4"
        aria-label="Próximo"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z" />
        </svg>
      </button>
    </div>
  );
}
