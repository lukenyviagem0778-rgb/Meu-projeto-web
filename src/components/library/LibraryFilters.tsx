"use client";

type LibraryFilter = "musicas" | "playlists" | "artists" | "albums";

interface LibraryFiltersProps {
  active: LibraryFilter;
  onChange: (filter: LibraryFilter) => void;
}

const FILTERS: { id: LibraryFilter; label: string }[] = [
  { id: "musicas", label: "Músicas" },
  { id: "playlists", label: "Playlists" },
  { id: "artists", label: "Artistas" },
  { id: "albums", label: "Álbuns" },
];

export function LibraryFilters({ active, onChange }: LibraryFiltersProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
      {FILTERS.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => onChange(f.id)}
          className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
            active === f.id
              ? "bg-ap-text-primary text-ap-bg-base"
              : "bg-ap-bg-overlay text-ap-text-muted hover:bg-ap-bg-input hover:text-ap-text-primary"
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}
