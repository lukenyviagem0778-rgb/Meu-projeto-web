"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useActiveMedia } from "./ActiveMediaContext";

function makeQid() {
  try {
    const uuid = globalThis.crypto?.randomUUID?.();
    if (uuid) return uuid;
  } catch {
    // ignore
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function extractYoutubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/
  );
  return m ? m[1] : null;
}

export interface VideoForPlayer {
  id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl?: string | null;
  artist: { stageName: string };
}

type QueueEntry = { qid: string; video: VideoForPlayer };

interface VideoPlayerState {
  queue: QueueEntry[];
  currentIndex: number;
  playing: boolean;
}

const RECENTLY_PLAYED_MAX = 15;

interface VideoPlayerContextValue {
  queue: VideoForPlayer[];
  queueIds: string[];
  currentIndex: number;
  playing: boolean;
  currentVideo: VideoForPlayer | null;
  youtubeId: string | null;
  videoCurrentTime: number;
  setVideoCurrentTime: (t: number) => void;
  recentlyPlayedIds: string[];
  autoQueueEnabled: boolean;
  playVideo: (video: VideoForPlayer, replaceQueue?: boolean) => void;
  addToQueue: (video: VideoForPlayer) => void;
  playNext: () => void;
  playNextOrFetchAutoQueue: () => Promise<void>;
  playPrevious: () => void;
  playAt: (index: number) => void;
  removeAt: (index: number) => void;
  move: (fromIndex: number, toIndex: number) => void;
  close: () => void;
  setAutoQueueEnabled: (v: boolean) => void;
}

const VideoPlayerContext = createContext<VideoPlayerContextValue | null>(null);

export function VideoPlayerProvider({ children }: { children: ReactNode }) {
  const activeMedia = useActiveMedia();
  const [state, setState] = useState<VideoPlayerState>({
    queue: [],
    currentIndex: 0,
    playing: true,
  });
  const [recentlyPlayedIds, setRecentlyPlayedIds] = useState<string[]>([]);
  const [autoQueueEnabled, setAutoQueueEnabled] = useState(true);
  const [videoCurrentTime, setVideoCurrentTime] = useState(0);

  const queueVideos = useMemo(
    () => state.queue.map((e) => e.video),
    [state.queue]
  );
  const queueIds = useMemo(() => state.queue.map((e) => e.qid), [state.queue]);
  const currentVideo = queueVideos[state.currentIndex] ?? null;
  const youtubeId = currentVideo ? extractYoutubeId(currentVideo.videoUrl) : null;

  const playVideo = useCallback(
    (video: VideoForPlayer, replaceQueue = true) => {
      activeMedia?.setActive("video");
      setVideoCurrentTime(0);
      setState((s) => ({
        queue: replaceQueue
          ? [{ qid: makeQid(), video }]
          : [...s.queue, { qid: makeQid(), video }],
        currentIndex: 0,
        playing: true,
      }));
    },
    [activeMedia]
  );

  const addToQueue = useCallback((video: VideoForPlayer) => {
    setState((s) => ({
      ...s,
      queue: [...s.queue, { qid: makeQid(), video }],
    }));
  }, []);

  useEffect(() => {
    const id = queueVideos[state.currentIndex]?.id;
    if (id) {
      setRecentlyPlayedIds((prev) => {
        const next = [id, ...prev.filter((x) => x !== id)];
        return next.slice(0, RECENTLY_PLAYED_MAX);
      });
    }
  }, [state.currentIndex, queueVideos]);

  const playNext = useCallback(() => {
    setState((s) => {
      const next = s.currentIndex + 1;
      if (next >= s.queue.length) {
        return { ...s, playing: false, currentIndex: s.currentIndex };
      }
      setVideoCurrentTime(0);
      return { ...s, currentIndex: next, playing: true };
    });
  }, []);

  const playNextOrFetchAutoQueue = useCallback(async () => {
    const hasNext = state.currentIndex + 1 < state.queue.length;
    if (hasNext) {
      playNext();
      return;
    }
    if (!autoQueueEnabled) {
      playNext();
      return;
    }
    const queueIds = state.queue.map((e) => e.video.id);
    const current = state.queue[state.currentIndex]?.video;
    const params = new URLSearchParams();
    params.set("limit", "5");
    params.set("strategy", "mixed");
    if (queueIds.length > 0) {
      params.set("exclude", queueIds.join(","));
    }
    if (recentlyPlayedIds.length > 0) {
      params.set("recentlyPlayed", recentlyPlayedIds.join(","));
    }
    if (current?.id) {
      params.set("currentVideoId", current.id);
    }
    try {
      const res = await fetch(`/api/videos/auto-queue?${params}`);
      if (res.ok) {
        const videos = await res.json();
        if (Array.isArray(videos) && videos.length > 0) {
          setVideoCurrentTime(0);
          setState((s) => {
            const nextQueue = [
              ...s.queue,
              ...videos.map((v) => ({ qid: makeQid(), video: v })),
            ];
            const nextIndex = s.currentIndex + 1;
            return {
              ...s,
              queue: nextQueue,
              currentIndex: nextIndex,
              playing: true,
            };
          });
          return;
        }
      }
    } catch {
      // ignore
    }
    playNext();
  }, [
    state.currentIndex,
    state.queue,
    autoQueueEnabled,
    recentlyPlayedIds,
    playNext,
  ]);

  const playPrevious = useCallback(() => {
    setState((s) => {
      const prev = s.currentIndex - 1;
      if (prev < 0) return s;
      setVideoCurrentTime(0);
      return { ...s, currentIndex: prev, playing: true };
    });
  }, []);

  const playAt = useCallback((index: number) => {
    setVideoCurrentTime(0);
    setState((s) => {
      if (index < 0 || index >= s.queue.length) return s;
      return { ...s, currentIndex: index, playing: true };
    });
  }, []);

  const removeAt = useCallback((index: number) => {
    setState((s) => {
      if (index < 0 || index >= s.queue.length) return s;
      const nextQueue = s.queue.slice();
      nextQueue.splice(index, 1);
      if (nextQueue.length === 0) {
        return { ...s, queue: [], currentIndex: 0, playing: false };
      }
      let nextIndex = s.currentIndex;
      if (index < s.currentIndex) nextIndex = s.currentIndex - 1;
      if (index === s.currentIndex) nextIndex = Math.min(s.currentIndex, nextQueue.length - 1);
      return { ...s, queue: nextQueue, currentIndex: nextIndex };
    });
  }, []);

  const move = useCallback((fromIndex: number, toIndex: number) => {
    setState((s) => {
      if (
        fromIndex < 0 ||
        fromIndex >= s.queue.length ||
        toIndex < 0 ||
        toIndex >= s.queue.length ||
        fromIndex === toIndex
      )
        return s;
      const nextQueue = s.queue.slice();
      const [moved] = nextQueue.splice(fromIndex, 1);
      nextQueue.splice(toIndex, 0, moved);

      let nextCurrent = s.currentIndex;
      if (fromIndex === s.currentIndex) {
        nextCurrent = toIndex;
      } else if (fromIndex < s.currentIndex && toIndex >= s.currentIndex) {
        nextCurrent = s.currentIndex - 1;
      } else if (fromIndex > s.currentIndex && toIndex <= s.currentIndex) {
        nextCurrent = s.currentIndex + 1;
      }

      return { ...s, queue: nextQueue, currentIndex: nextCurrent };
    });
  }, []);

  const close = useCallback(() => {
    activeMedia?.setActive(null);
    setState({ queue: [], currentIndex: 0, playing: false });
    setVideoCurrentTime(0);
  }, [activeMedia]);


  const value = useMemo<VideoPlayerContextValue>(
    () => ({
      ...state,
      queue: queueVideos,
      queueIds,
      currentVideo,
      youtubeId,
      videoCurrentTime,
      setVideoCurrentTime,
      recentlyPlayedIds,
      autoQueueEnabled,
      playVideo,
      addToQueue,
      playNext,
      playNextOrFetchAutoQueue,
      playPrevious,
      playAt,
      removeAt,
      move,
      close,
      setAutoQueueEnabled,
    }),
    [
      state.queue,
      state.currentIndex,
      state.playing,
      queueVideos,
      queueIds,
      currentVideo,
      youtubeId,
      videoCurrentTime,
      recentlyPlayedIds,
      autoQueueEnabled,
      playVideo,
      addToQueue,
      playNext,
      playNextOrFetchAutoQueue,
      playPrevious,
      playAt,
      removeAt,
      move,
      close,
    ]
  );

  return (
    <VideoPlayerContext.Provider value={value}>
      {children}
    </VideoPlayerContext.Provider>
  );
}

export function useVideoPlayer() {
  const ctx = useContext(VideoPlayerContext);
  if (!ctx)
    throw new Error("useVideoPlayer must be used within VideoPlayerProvider");
  return ctx;
}
