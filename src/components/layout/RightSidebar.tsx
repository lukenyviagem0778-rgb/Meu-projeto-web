import { RightSidebarContent } from "./RightSidebarContent";
import { prisma } from "@/lib/db";

export async function RightSidebar() {
  const topTracks = await prisma.track.findMany({
    orderBy: [{ playsCount: "desc" }, { createdAt: "desc" }],
    take: 6,
    include: { artist: true },
  });

  const serializable = topTracks.map((t) => ({
    id: t.id,
    title: t.title,
    coverUrl: t.coverUrl,
    playsCount: t.playsCount,
    audioUrl: t.audioUrl,
    durationSec: t.durationSec,
    artist: { stageName: t.artist.stageName },
  }));

  return <RightSidebarContent topTracks={serializable} />;
}
