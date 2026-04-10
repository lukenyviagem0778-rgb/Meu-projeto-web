"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

type ActiveMedia = "music" | "video" | null;

interface ActiveMediaContextValue {
  active: ActiveMedia;
  setActive: (t: ActiveMedia) => void;
}

const ActiveMediaContext = createContext<ActiveMediaContextValue | null>(null);

export function ActiveMediaProvider({ children }: { children: ReactNode }) {
  const [active, setActiveState] = useState<ActiveMedia>(null);
  const setActive = useCallback((t: ActiveMedia) => setActiveState(t), []);
  return (
    <ActiveMediaContext.Provider value={{ active, setActive }}>
      {children}
    </ActiveMediaContext.Provider>
  );
}

export function useActiveMedia() {
  return useContext(ActiveMediaContext);
}
