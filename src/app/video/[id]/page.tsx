import Link from "next/link";
import { notFound } from "next/navigation";
import { VideoEmbed } from "@/components/player/VideoEmbed";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

function extractYoutubeId(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/
  );
  return m ? m[1] : null;
}

export default async function VideoPage({ params }: Props) {
  const { id } = await params;
  const video = await prisma.video.findUnique({
    where: { id },
    include: {
      artist: true,
    },
  });

  if (!video) notFound();

  const youtubeId = extractYoutubeId(video.videoUrl);

  function formatCompact(n: number) {
    return Intl.NumberFormat("pt-PT", { notation: "compact" }).format(n);
  }

  return (
    <>
      <Link
        href="/videos"
        className="mb-6 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"
      >
        ← Voltar aos Vídeos
      </Link>

      <div className="space-y-6">
        <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
          {youtubeId ? (
            <VideoEmbed videoId={video.id} youtubeId={youtubeId} />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 text-white/50">
              <p>Vídeo não disponível para reprodução</p>
              <a
                href={video.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
              >
                Abrir link externo
              </a>
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-white md:text-3xl">
            {video.title}
          </h1>
          <p className="mt-2 text-lg text-white/70">{video.artist.stageName}</p>
          <div className="mt-2 text-sm text-white/55">
            {formatCompact(video.viewsCount)} visualizações
            {video.category && ` · ${video.category}`}
          </div>
        </div>

        <Link
          href={`/videos`}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-4 py-2 text-sm text-white/80 transition hover:bg-black/30"
        >
          Ver mais vídeos
        </Link>
      </div>
    </>
  );
}
