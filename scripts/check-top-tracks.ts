import "dotenv/config";
import { prisma } from "../src/lib/db";

async function main() {
  const topCount = await prisma.track.count({
    where: { classification: "top" },
  });
  const totalCount = await prisma.track.count();
  const topTracks = await prisma.track.findMany({
    where: { classification: "top" },
    take: 10,
    select: {
      id: true,
      title: true,
      classification: true,
      artist: { select: { stageName: true } },
    },
  });

  console.log("\n📊 Tracks no banco:");
  console.log(`   Total: ${totalCount}`);
  console.log(`   Com classification="top": ${topCount}`);
  if (topTracks.length > 0) {
    console.log("\n   Exemplos de músicas top:");
    topTracks.forEach((t, i) =>
      console.log(`   ${i + 1}. ${t.title} - ${t.artist.stageName}`)
    );
  } else {
    console.log("\n   Nenhuma música classificada como 'top' encontrada.");
    console.log("   A fila automática só funcionará após classificar músicas ou reimportar do WordPress.");
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
