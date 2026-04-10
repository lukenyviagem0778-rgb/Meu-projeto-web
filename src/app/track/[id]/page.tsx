import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToPlaylistButton } from "@/components/playlist/AddToPlaylistButton";
import { AudioPlayer } from "@/components/player/AudioPlayer";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TrackPage({ params }: Props) {
  const { id } = await params;
  const track = await prisma.track.findUnique({
    where: { id },
    include: {
      artist: true,
      genre: true,
    },
  });

  if (!track) notFound();

  function formatCompact(n: number) {
    return Intl.NumberFormat("pt-PT", { notation: "compact" }).format(n);
  }

  return (
    <>
      <Link
        href="/musicas"
        className="mb-6 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"
      >
        ← Voltar às Músicas
      </Link>

      <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
        <div className="shrink-0">
          <div className="aspect-square w-full max-w-xs overflow-hidden rounded-2xl">
            {track.coverUrl ? (
              <img
                src={track.coverUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/10 to-white/5">
                <svg
                  width="80"
                  height="80"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="text-white/30"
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
            {track.title}
          </h1>
          <p className="mt-2 text-lg text-white/70">{track.artist.stageName}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-white/55">
            {track.genre && <span>{track.genre.name}</span>}
            <span>·</span>
            <span>{formatCompact(track.playsCount)} toques</span>
            {track.durationSec && (
              <>
                <span>·</span>
                <span>
                  {Math.floor(track.durationSec / 60)}:
                  {(track.durationSec % 60).toString().padStart(2, "0")}
                </span>
              </>
            )}
          </div>

          <div className="mt-8">
            <AudioPlayer
              audioUrl={track.audioUrl}
              title={track.title}
              trackId={track.id}
            />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <AddToPlaylistButton trackId={track.id} />
            <Link
              href="/videos"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm text-white/80 transition hover:bg-black/30"
            >
              Ver vídeos
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
