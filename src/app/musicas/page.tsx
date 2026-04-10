import { TrackLoop } from "@/components/loops";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function MusicasPage() {
  const tracks = await prisma.track.findMany({
    orderBy: [{ playsCount: "desc" }, { createdAt: "desc" }],
    include: {
      artist: true,
      genre: true,
    },
  });

  return (
    <>
      <div className="mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Biblioteca de Músicas
          </h1>
        </div>
        <p className="mt-2 text-white/55">
          Descubra e ouça as faixas mais tocadas.
        </p>
      </div>

      <TrackLoop
        items={tracks}
        columns={5}
        emptyMessage="Nenhuma música disponível ainda."
      />
    </>
  );
}
