import Link from "next/link";

interface PlaylistCardProps {
  playlist: {
    id: string;
    title: string;
    coverUrl: string | null;
    _count?: { tracks: number };
  };
  layout?: "grid" | "horizontal";
}

const PlaylistIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 24 24"
    fill="none"
    className="text-white/40"
  >
    <path
      d="M9 18V5l12-2v13"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function PlaylistCard({ playlist, layout = "grid" }: PlaylistCardProps) {
  const trackCount = playlist._count?.tracks ?? 0;

  if (layout === "horizontal") {
    return (
      <Link
        href={`/playlist/${playlist.id}`}
        className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-black/20 p-4 transition hover:bg-black/35"
      >
        <div className="aspect-square size-16 shrink-0 overflow-hidden rounded-xl">
          {playlist.coverUrl ? (
            <img
              alt=""
              src={playlist.coverUrl}
              className="h-full w-full object-cover transition group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ap-primary-muted to-ap-secondary-muted">
              <PlaylistIcon />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold text-white">{playlist.title}</div>
          <div className="text-sm text-white/55">{trackCount} músicas</div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/playlist/${playlist.id}`}
      className="group overflow-hidden rounded-2xl border border-white/10 bg-black/20 transition hover:bg-black/35"
    >
      <div className="aspect-square overflow-hidden">
        {playlist.coverUrl ? (
          <img
            alt=""
            src={playlist.coverUrl}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ap-primary-muted to-ap-secondary-muted">
            <PlaylistIcon />
          </div>
        )}
      </div>
      <div className="p-4">
        <div className="font-semibold text-white">{playlist.title}</div>
        <div className="text-sm text-white/55">{trackCount} músicas</div>
      </div>
    </Link>
  );
}
