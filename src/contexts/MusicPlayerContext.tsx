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

export interface TrackForPlayer {
  id: string;
  title: string;
  audioUrl: string;
  coverUrl?: string | null;
  durationSec?: number | null;
  artist: { stageName: string };
}

function makeQid() {
  try {
    const uuid = globalThis.crypto?.randomUUID?.();
    if (uuid) return uuid;
  } catch {
    // ignore
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

type QueueEntry = { qid: string; track: TrackForPlayer };

interface MusicPlayerState {
  queue: QueueEntry[];
  currentIndex: number;
  playing: boolean;
  currentTime: number;
  duration: number;
}

const RECENTLY_PLAYED_MAX = 15;

interface MusicPlayerContextValue {
  queue: TrackForPlayer[];
  queueIds: string[];
  currentIndex: number;
  playing: boolean;
  currentTime: number;
  duration: number;
  currentTrack: TrackForPlayer | null;
  recentlyPlayedIds: string[];
  autoQueueEnabled: boolean;
  playTrack: (track: TrackForPlayer, replaceQueue?: boolean) => void;
  addToQueue: (track: TrackForPlayer) => void;
  addTracksToQueue: (tracks: TrackForPlayer[]) => void;
  playNext: () => void;
  playNextOrFetchAutoQueue: () => Promise<void>;
  playPrevious: () => void;
  playAt: (index: number) => void;
  removeAt: (index: number) => void;
  move: (fromIndex: number, toIndex: number) => void;
  togglePlay: () => void;
  setProgress: (currentTime: number, duration: number) => void;
  setPlaying: (v: boolean) => void;
  setAutoQueueEnabled: (v: boolean) => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextValue | null>(null);

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const activeMedia = useActiveMedia();
  const [state, setState] = useState<MusicPlayerState>({
    queue: [],
    currentIndex: 0,
    playing: false,
    currentTime: 0,
    duration: 0,
  });
  const [recentlyPlayedIds, setRecentlyPlayedIds] = useState<string[]>([]);
  const [autoQueueEnabled, setAutoQueueEnabled] = useState(true);

  const queueTracks = useMemo(
    () => state.queue.map((e) => e.track),
    [state.queue]
  );
  const queueIds = useMemo(() => state.queue.map((e) => e.qid), [state.queue]);
  const currentTrack = queueTracks[state.currentIndex] ?? null;

  const playTrack = useCallback(
    (track: TrackForPlayer, replaceQueue = true) => {
      activeMedia?.setActive("music");
      setState((s) => ({
        ...s,
        queue: replaceQueue
          ? [{ qid: makeQid(), track }]
          : [...s.queue, { qid: makeQid(), track }],
        currentIndex: 0,
        playing: true,
        currentTime: 0,
        duration: 0,
      }));
    },
    [activeMedia]
  );

  const addToQueue = useCallback((track: TrackForPlayer) => {
    setState((s) => ({
      ...s,
      queue: [...s.queue, { qid: makeQid(), track }],
    }));
  }, []);

  const addTracksToQueue = useCallback((tracks: TrackForPlayer[]) => {
    if (tracks.length === 0) return;
    setState((s) => ({
      ...s,
      queue: [
        ...s.queue,
        ...tracks.map((track) => ({ qid: makeQid(), track })),
      ],
    }));
  }, []);

  useEffect(() => {
    const id = queueTracks[state.currentIndex]?.id;
    if (id) {
      setRecentlyPlayedIds((prev) => {
        const next = [id, ...prev.filter((x) => x !== id)];
        return next.slice(0, RECENTLY_PLAYED_MAX);
      });
    }
  }, [state.currentIndex, queueTracks]);

  const playNext = useCallback(() => {
    setState((s) => {
      const next = s.currentIndex + 1;
      if (next >= s.queue.length) {
        return { ...s, playing: false, currentIndex: s.currentIndex, currentTime: 0, duration: 0 };
      }
      return { ...s, currentIndex: next, playing: true, currentTime: 0, duration: 0 };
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
    const queueIds = state.queue.map((e) => e.track.id);
    const current = state.queue[state.currentIndex]?.track;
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
      params.set("currentTrackId", current.id);
    }
    try {
      const res = await fetch(`/api/tracks/auto-queue?${params}`);
      if (res.ok) {
        const tracks = await res.json();
        if (Array.isArray(tracks) && tracks.length > 0) {
          setState((s) => {
            const nextQueue = [
              ...s.queue,
              ...tracks.map((t) => ({ qid: makeQid(), track: t })),
            ];
            const nextIndex = s.currentIndex + 1;
            return {
              ...s,
              queue: nextQueue,
              currentIndex: nextIndex,
              playing: true,
              currentTime: 0,
              duration: 0,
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
      if (s.currentTime > 3) {
        return { ...s, currentTime: 0 };
      }
      const prev = s.currentIndex - 1;
      if (prev < 0) return { ...s, currentTime: 0 };
      return { ...s, currentIndex: prev, playing: true, currentTime: 0, duration: 0 };
    });
  }, []);

  const playAt = useCallback((index: number) => {
    setState((s) => {
      if (index < 0 || index >= s.queue.length) return s;
      return { ...s, currentIndex: index, playing: true, currentTime: 0, duration: 0 };
    });
  }, []);

  const removeAt = useCallback((index: number) => {
    setState((s) => {
      if (index < 0 || index >= s.queue.length) return s;
      const nextQueue = s.queue.slice();
      nextQueue.splice(index, 1);
      if (nextQueue.length === 0) {
        return { ...s, queue: [], currentIndex: 0, playing: false, currentTime: 0, duration: 0 };
      }
      let nextIndex = s.currentIndex;
      if (index < s.currentIndex) nextIndex = s.currentIndex - 1;
      if (index === s.currentIndex) nextIndex = Math.min(s.currentIndex, nextQueue.length - 1);
      return { ...s, queue: nextQueue, currentIndex: nextIndex, playing: s.playing };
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

  const togglePlay = useCallback(() => {
    setState((s) => ({ ...s, playing: !s.playing }));
  }, []);

  const setProgress = useCallback((currentTime: number, duration: number) => {
    setState((s) => ({ ...s, currentTime, duration }));
  }, []);

  const value = useMemo<MusicPlayerContextValue>(
    () => ({
      ...state,
      queue: queueTracks,
      queueIds,
      currentTrack,
      recentlyPlayedIds,
      autoQueueEnabled,
      playTrack,
      addToQueue,
      addTracksToQueue,
      playNext,
      playNextOrFetchAutoQueue,
      playPrevious,
      playAt,
      removeAt,
      move,
      togglePlay,
      setProgress,
      setPlaying: (v) => setState((s) => ({ ...s, playing: v })),
      setAutoQueueEnabled,
    }),
    [
      state.queue,
      state.currentIndex,
      state.playing,
      state.currentTime,
      state.duration,
      queueTracks,
      queueIds,
      currentTrack,
      recentlyPlayedIds,
      autoQueueEnabled,
      playTrack,
      addToQueue,
      addTracksToQueue,
      playNext,
      playNextOrFetchAutoQueue,
      playPrevious,
      playAt,
      removeAt,
      move,
      togglePlay,
      setProgress,
    ]
  );

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) throw new Error("useMusicPlayer must be used within MusicPlayerProvider");
  return ctx;
}
