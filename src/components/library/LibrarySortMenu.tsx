"use client";

import { useState, useRef, useEffect } from "react";

export type LibrarySort = "recent" | "recentlyAdded" | "alphabetical";

interface LibrarySortMenuProps {
  sort: LibrarySort;
  onSortChange: (sort: LibrarySort) => void;
}

const SORT_OPTIONS: { id: LibrarySort; label: string }[] = [
  { id: "recent", label: "Recentes" },
  { id: "recentlyAdded", label: "Adicionados recentemente" },
  { id: "alphabetical", label: "Ordem alfabética" },
];

export function LibrarySortMenu({ sort, onSortChange }: LibrarySortMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  const currentLabel = SORT_OPTIONS.find((o) => o.id === sort)?.label ?? "Recentes";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-ap-text-muted transition hover:bg-ap-bg-input hover:text-ap-text-primary"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <span>{currentLabel}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className={`transition ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full z-10 mt-1 min-w-[200px] rounded-lg border border-ap-border-subtle bg-ap-bg-elevated py-1 shadow-xl">
          <div className="border-b border-ap-border-subtle px-3 py-2 text-xs font-semibold uppercase tracking-wider text-ap-text-muted">
            Ordenar por
          </div>
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onSortChange(opt.id);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition hover:bg-ap-bg-input ${
                sort === opt.id ? "text-ap-primary" : "text-ap-text-primary"
              }`}
            >
              {sort === opt.id && (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="shrink-0"
                  aria-hidden
                >
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                </svg>
              )}
              <span className={sort === opt.id ? "font-medium" : ""}>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
