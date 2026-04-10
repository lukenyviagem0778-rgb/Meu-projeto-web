import Link from "next/link";
import { notFound } from "next/navigation";
import { TrackCard } from "@/components/media/TrackCard";
import { prisma } from "@/lib/db";
export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function PlaylistPage({ params }: Props) {
  const { id } = await params;
  const playlist = await prisma.playlist.findUnique({
    where: { id },
    include: {
      owner: true,
      tracks: {
        orderBy: { sortOrder: "asc" },
        include: { track: { include: { artist: true, genre: true } } },
      },
    },
  });

  if (!playlist) notFound();

  return (
    <>
      <Link
        href="/playlists"
        className="mb-6 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"
      >
        ← Voltar às Playlists
      </Link>

      <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
        <div className="shrink-0">
          <div className="aspect-square w-full max-w-xs overflow-hidden rounded-2xl">
            {playlist.coverUrl ? (
              <img
                src={playlist.coverUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ap-primary-muted to-ap-secondary-muted">
                <svg
                  width="80"
                  height="80"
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
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold text-white md:text-3xl">
            {playlist.title}
          </h1>
          <p className="mt-2 text-white/55">
            {playlist.tracks.length} músicas
          </p>

          <div className="mt-8 space-y-3">
            {playlist.tracks.length === 0 ? (
              <p className="text-white/55">
                Ainda não há músicas. Adiciona músicas a partir das páginas de
                cada faixa.
              </p>
            ) : (
              playlist.tracks.map((pt) => (
                <TrackCard
                  key={pt.id}
                  track={pt.track}
                  layout="horizontal"
                />
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
