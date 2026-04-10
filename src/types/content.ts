import type { TrackForPlayer } from "@/contexts/MusicPlayerContext";

export type ContentType = "track" | "video" | "playlist" | "post";

export type TrackItem = TrackForPlayer & {
  playsCount?: number;
  genre?: { name: string } | null;
};

export type VideoItem = {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  viewsCount: number;
  artist: { stageName: string };
  videoUrl: string;
};

export type PlaylistItem = {
  id: string;
  title: string;
  coverUrl: string | null;
  _count?: { tracks: number };
};

export type PostItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImageUrl: string | null;
  publishedAt: Date | null;
  categories?: Array<{ category: { name: string } }>;
};

export interface ContentLoopProps<T> {
  items: T[];
  contentType: ContentType;
  layout?: "grid" | "list";
  columns?: 1 | 2 | 3 | 4 | 5 | 6;
  listGap?: "sm" | "md" | "lg";
  emptyMessage?: string;
  itemClassName?: string;
}
