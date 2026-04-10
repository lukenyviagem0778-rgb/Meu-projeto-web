"use client";

import { useLayout } from "@/contexts/LayoutContext";
import { LeftSidebar } from "./LeftSidebar";

interface LayoutBodyProps {
  children: React.ReactNode;
  rightSidebar: React.ReactNode;
}

export function LayoutBody({ children, rightSidebar }: LayoutBodyProps) {
  const { rightSidebarMaximized } = useLayout();

  return (
    <div className="relative z-10 flex h-[calc(100vh-3.5rem)] overflow-hidden pt-14">
      <LeftSidebar />
      <main
        className={`min-h-0 min-w-0 overflow-y-auto px-4 pb-24 pt-6 md:px-6 transition-opacity ${
          rightSidebarMaximized ? "hidden flex-1" : "flex-1"
        }`}
      >
        {children}
      </main>
      <div
        className={`flex min-h-0 flex-col overflow-hidden transition-all duration-200 ease-out ${
          rightSidebarMaximized ? "min-w-0 flex-1" : "shrink-0"
        }`}
      >
        {rightSidebar}
      </div>
    </div>
  );
}
