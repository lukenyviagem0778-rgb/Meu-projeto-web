import Link from "next/link";
import { SearchBar } from "@/components/home/SearchBar";
import { TrackCard } from "@/components/media/TrackCard";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

function formatCompact(n: number) {
  return Intl.NumberFormat("pt-PT", { notation: "compact" }).format(n);
}

interface Props {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const hasQuery = query.length >= 2;

  let tracks: Awaited<ReturnType<typeof prisma.track.findMany<{ include: { artist: true; genre: true } }>>> = [];
  let videos: { id: string; title: string; thumbnailUrl: string | null; viewsCount: number; artist: { stageName: string } }[] = [];
  let posts: { id: string; title: string; slug: string; excerpt: string | null; coverImageUrl: string | null }[] = [];

  if (hasQuery) {
    const [tracksRes, videosRes, postsRes] = await Promise.all([
      prisma.track.findMany({
        where: {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { artist: { stageName: { contains: query, mode: "insensitive" } } },
          ],
        },
        take: 10,
        include: { artist: true, genre: true },
      }),
      prisma.video.findMany({
        where: {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { artist: { stageName: { contains: query, mode: "insensitive" } } },
          ],
        },
        take: 10,
        include: { artist: true },
      }),
      prisma.blogPost.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { excerpt: { contains: query, mode: "insensitive" } },
          ],
        },
        take: 10,
        select: {
          id: true,
          title: true,
          slug: true,
          excerpt: true,
          coverImageUrl: true,
        },
      }),
    ]);
    tracks = tracksRes;
    videos = videosRes;
    posts = postsRes;
  }

  const total = tracks.length + videos.length + posts.length;

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          Pesquisa
        </h1>
        <div className="mt-4 max-w-xl">
          <SearchBar
            placeholder="Pesquisar músicas, artistas, álbuns…"
            defaultValue={query}
          />
        </div>
      </div>

      {!hasQuery ? (
        <p className="text-white/55">
          Digite pelo menos 2 caracteres para pesquisar.
        </p>
      ) : total === 0 ? (
        <p className="text-white/55">Nenhum resultado para &quot;{query}&quot;.</p>
      ) : (
        <div className="space-y-10">
          {tracks.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold text-white">Músicas</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {tracks.map((t) => (
                  <TrackCard
                    key={t.id}
                    track={{ ...t, playsCount: t.playsCount }}
                    layout="horizontal"
                  />
                ))}
              </div>
            </section>
          )}

          {videos.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold text-white">Vídeos</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {videos.map((v) => (
                  <Link
                    key={v.id}
                    href={`/video/${v.id}`}
                    className="group overflow-hidden rounded-2xl border border-white/10 bg-black/20 transition hover:bg-black/35"
                  >
                    <div className="aspect-[16/10] overflow-hidden">
                      {v.thumbnailUrl ? (
                        <img
                          alt=""
                          src={v.thumbnailUrl}
                          className="h-full w-full object-cover transition group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="h-full w-full bg-white/5" />
                      )}
                    </div>
                    <div className="p-4">
                      <div className="line-clamp-1 font-semibold text-white">
                        {v.title}
                      </div>
                      <div className="text-sm text-white/55">
                        {v.artist.stageName}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {posts.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold text-white">Blog</h2>
              <div className="space-y-4">
                {posts.map((p) => (
                  <Link
                    key={p.id}
                    href={`/blog/${p.slug}`}
                    className="flex gap-4 rounded-2xl border border-white/10 bg-black/20 p-4 transition hover:bg-black/35"
                  >
                    <div className="size-16 shrink-0 overflow-hidden rounded-xl">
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
        </div>
      )}
    </>
  );
}
