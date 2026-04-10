import Link from "next/link";
import { TrackCard } from "@/components/media/TrackCard";
import { VideoCard } from "@/components/media/VideoCard";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ExplorarPage() {
  const [tracks, videos, posts] = await Promise.all([
    prisma.track.findMany({
      orderBy: { playsCount: "desc" },
      take: 6,
      include: { artist: true, genre: true },
    }),
    prisma.video.findMany({
      orderBy: { publishedAt: "desc" },
      take: 6,
      include: { artist: true },
    }),
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 4,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImageUrl: true,
      },
    }),
  ]);

  return (
    <>
      <div className="mb-10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Explorar
          </h1>
        </div>
        <p className="mt-2 text-white/55">
          Descubra músicas, vídeos e novidades em destaque.
        </p>
      </div>

      {tracks.length > 0 && (
        <section className="mb-12">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Músicas em Destaque</h2>
            <Link
              href="/musicas"
              className="text-sm text-white/55 transition hover:text-white"
            >
              Ver todas
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tracks.map((t) => (
              <TrackCard key={t.id} track={{ ...t, playsCount: t.playsCount }} />
            ))}
          </div>
        </section>
      )}

      {videos.length > 0 && (
        <section className="mb-12">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Vídeos Recentes</h2>
            <Link
              href="/videos"
              className="text-sm text-white/55 transition hover:text-white"
            >
              Ver todos
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Novidades do Blog</h2>
            <Link
              href="/blog"
              className="text-sm text-white/55 transition hover:text-white"
            >
              Ver todas
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {posts.map((p) => (
              <Link
                key={p.id}
                href={`/blog/${p.slug}`}
                className="flex gap-4 rounded-2xl border border-white/10 bg-black/20 p-4 transition hover:bg-black/35"
              >
                <div className="size-20 shrink-0 overflow-hidden rounded-xl">
                  {p.coverImageUrl ? (
                    <img
                      alt=""
                      src={p.coverImageUrl}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-white/5 text-xs text-white/40">
                      NEWS
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-white">{p.title}</div>
                  {p.excerpt && (
                    <p className="mt-1 line-clamp-2 text-sm text-white/55">
                      {p.excerpt}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {tracks.length === 0 && videos.length === 0 && posts.length === 0 && (
        <div className="rounded-2xl border border-white/10 bg-black/25 p-12 text-center text-white/65">
          Ainda não há conteúdo para explorar.
        </div>
      )}
    </>
  );
}
