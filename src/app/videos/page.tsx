import { VideoLoop } from "@/components/loops";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function VideosPage() {
  const videos = await prisma.video.findMany({
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    include: {
      artist: true,
    },
  });

  return (
    <>
      <div className="mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Biblioteca de Vídeos
          </h1>
        </div>
        <p className="mt-2 text-white/55">
          Clipes e lançamentos recém-publicados.
        </p>
      </div>

      <VideoLoop
        items={videos}
        columns={3}
        emptyMessage="Nenhum vídeo disponível ainda."
      />
    </>
  );
}
