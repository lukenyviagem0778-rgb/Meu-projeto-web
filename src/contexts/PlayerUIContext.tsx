"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface PlayerUIContextValue {
  queueOpen: boolean;
  fullscreenOpen: boolean;
  openQueue: () => void;
  closeQueue: () => void;
  toggleQueue: () => void;
  openFullscreen: () => void;
  closeFullscreen: () => void;
  toggleFullscreen: () => void;
}

const PlayerUIContext = createContext<PlayerUIContextValue | null>(null);

export function PlayerUIProvider({ children }: { children: ReactNode }) {
  const [queueOpen, setQueueOpen] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const openQueue = useCallback(() => setQueueOpen(true), []);
  const closeQueue = useCallback(() => setQueueOpen(false), []);
  const toggleQueue = useCallback(() => setQueueOpen((v) => !v), []);

  const openFullscreen = useCallback(() => setFullscreenOpen(true), []);
  const closeFullscreen = useCallback(() => setFullscreenOpen(false), []);
  const toggleFullscreen = useCallback(() => setFullscreenOpen((v) => !v), []);

  const value = useMemo<PlayerUIContextValue>(
    () => ({
      queueOpen,
      fullscreenOpen,
      openQueue,
      closeQueue,
      toggleQueue,
      openFullscreen,
      closeFullscreen,
      toggleFullscreen,
    }),
    [
      queueOpen,
      fullscreenOpen,
      openQueue,
      closeQueue,
      toggleQueue,
      openFullscreen,
      closeFullscreen,
      toggleFullscreen,
    ]
  );

  return (
    <PlayerUIContext.Provider value={value}>
      {children}
    </PlayerUIContext.Provider>
  );
}

export function usePlayerUI() {
  const ctx = useContext(PlayerUIContext);
  if (!ctx) throw new Error("usePlayerUI must be used within PlayerUIProvider");
  return ctx;
}

