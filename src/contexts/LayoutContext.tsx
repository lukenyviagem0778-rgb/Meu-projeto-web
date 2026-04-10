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

const STORAGE_LEFT = "apathany:layout:leftCollapsed";
const STORAGE_RIGHT = "apathany:layout:rightCollapsed";
const STORAGE_RIGHT_MAX = "apathany:layout:rightMaximized";

interface LayoutContextValue {
  leftSidebarCollapsed: boolean;
  rightSidebarCollapsed: boolean;
  rightSidebarMaximized: boolean;
  toggleLeftSidebar: () => void;
  toggleRightSidebar: () => void;
  toggleRightSidebarMaximized: () => void;
}

const LayoutContext = createContext<LayoutContextValue | null>(null);

function readStored(key: string, fallback: boolean): boolean {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw === "1") return true;
    if (raw === "0") return false;
  } catch {
    // ignore
  }
  return fallback;
}

function writeStored(key: string, value: boolean) {
  try {
    localStorage.setItem(key, value ? "1" : "0");
  } catch {
    // ignore
  }
}

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);
  const [rightMaximized, setRightMaximized] = useState(false);

  useEffect(() => {
    setLeftCollapsed(readStored(STORAGE_LEFT, false));
    setRightCollapsed(readStored(STORAGE_RIGHT, false));
    setRightMaximized(readStored(STORAGE_RIGHT_MAX, false));
  }, []);

  const toggleLeft = useCallback(() => {
    setLeftCollapsed((v) => {
      const next = !v;
      writeStored(STORAGE_LEFT, next);
      return next;
    });
  }, []);

  const toggleRight = useCallback(() => {
    setRightCollapsed((v) => {
      const next = !v;
      writeStored(STORAGE_RIGHT, next);
      return next;
    });
  }, []);

  const toggleRightMaximized = useCallback(() => {
    setRightMaximized((v) => {
      const next = !v;
      writeStored(STORAGE_RIGHT_MAX, next);
      return next;
    });
  }, []);

  const value = useMemo<LayoutContextValue>(
    () => ({
      leftSidebarCollapsed: leftCollapsed,
      rightSidebarCollapsed: rightCollapsed,
      rightSidebarMaximized: rightMaximized,
      toggleLeftSidebar: toggleLeft,
      toggleRightSidebar: toggleRight,
      toggleRightSidebarMaximized: toggleRightMaximized,
    }),
    [leftCollapsed, rightCollapsed, rightMaximized, toggleLeft, toggleRight, toggleRightMaximized]
  );

  return (
    <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>
  );
}

export function useLayout() {
  const ctx = useContext(LayoutContext);
  if (!ctx) throw new Error("useLayout must be used within LayoutProvider");
  return ctx;
}
