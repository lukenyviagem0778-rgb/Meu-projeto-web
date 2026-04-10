import Link from "next/link";

import { SearchBar } from "@/components/home/SearchBar";
import { SectionHeader } from "@/components/home/SectionHeader";
import { Chip } from "@/components/ui/Chip";
import { VideoLoop, PostLoop } from "@/components/loops";
import { SectionWidget } from "@/components/widgets";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [recentVideos, novidades] = await Promise.all([
    prisma.video.findMany({
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 6,
      include: {
        artist: true,
      },
    }),
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 5,
      include: {
        categories: { include: { category: true } },
      },
    }),
  ]);

  const hasContent = recentVideos.length > 0 || novidades.length > 0;

  return (
    <>
      <div className="space-y-8">
        <section className="relative overflow-hidden rounded-[28px] border border-ap-border-subtle bg-ap-bg-elevated p-8 shadow-ap-card backdrop-blur-xl md:p-10">
          <div className="absolute inset-0 opacity-70 bg-[radial-gradient(circle_at_0%_0%,var(--ap-secondary-muted),transparent_55%),radial-gradient(circle_at_90%_20%,var(--ap-primary-muted),transparent_55%)]" />
          <div className="relative">
            <div className="flex items-start gap-4">
              <div className="grid size-12 place-items-center rounded-2xl bg-ap-bg-elevated text-ap-text-muted">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden
                >
                  <path
                    d="M9 18V5l12-2v13"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M9 18a2 2 0 11-4 0 2 2 0 014 0zM21 16a2 2 0 11-4 0 2 2 0 014 0z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <h1 className="text-4xl font-black tracking-tight md:text-5xl">
                  Olá, <span className="text-ap-text-secondary">Denylson Danial</span>!
                </h1>
                <p className="mt-3 max-w-xl text-base leading-7 text-ap-text-muted">
                  Bem-vindo de volta à APATHANY. Descubra os melhores artistas,
                  músicas e tendências musicais.
                </p>
              </div>
            </div>

            <div className="mt-8">
              <SearchBar />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="text-sm text-ap-text-faint">Popular:</span>
              <Chip href="/search?q=Afrobeat">Afrobeat</Chip>
              <Chip href="/search?q=Hip+Hop">Hip Hop</Chip>
              <Chip href="/search?q=Kizomba">Kizomba</Chip>
            </div>

            {!hasContent ? (
              <div className="mt-9 rounded-2xl border border-ap-border-subtle bg-ap-bg-overlay p-5 text-sm text-ap-text-muted">
                Ainda não há conteúdo migrado para o novo banco. Quando
                começarmos a importação do WordPress, esta Home vai preencher
                automaticamente com músicas, vídeos e posts.
              </div>
            ) : null}
          </div>
        </section>
      </div>

      <SectionWidget
        className="mt-10 rounded-[28px] border border-ap-border-subtle bg-gradient-to-b from-ap-primary-muted via-ap-primary-muted/50 to-transparent p-7 backdrop-blur-xl md:p-8"
        title="Vídeos Recentes"
        subtitle="Destaques e lançamentos recém-publicados."
        href="/videos"
      >
        <VideoLoop
          items={recentVideos}
          layout="carousel"
          columns={3}
          emptyMessage="Sem vídeos ainda. Quando importarmos do WordPress, esta seção vai mostrar os lançamentos com capas e visualizações."
        />
      </SectionWidget>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <SectionWidget
          className="rounded-[28px] border border-ap-border-subtle bg-ap-bg-elevated p-7 backdrop-blur-xl md:p-8"
          title="Novidades"
          subtitle="Editorial, tendências e anúncios."
          href="/blog"
        >
          <PostLoop
            items={novidades}
            layout="list"
            listGap="md"
            emptyMessage="Sem posts publicados ainda. Assim que migrarmos o blog do WordPress, as novidades aparecem aqui com destaque."
          />
        </SectionWidget>

        <div className="rounded-[28px] border border-ap-border-subtle bg-ap-bg-elevated p-7 backdrop-blur-xl md:p-8">
          <SectionHeader title="Ações rápidas" />
          <div className="mt-6 space-y-3 text-sm text-ap-text-muted">
            <Link
              href="/playlists/new"
              className="block rounded-2xl border border-ap-border-subtle bg-ap-bg-overlay p-4 transition hover:bg-ap-bg-input"
            >
              <div className="font-semibold text-ap-text-primary">Criar Playlist</div>
              <div className="mt-1 text-ap-text-muted">
                Organize suas favoritas (MVP).
              </div>
            </Link>
            <Link
              href="/blog"
              className="block rounded-2xl border border-ap-border-subtle bg-ap-bg-overlay p-4 transition hover:bg-ap-bg-input"
            >
              <div className="font-semibold text-ap-text-primary">Abrir Blog</div>
              <div className="mt-1 text-ap-text-muted">
                Ver publicações e novidades editoriais.
              </div>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
