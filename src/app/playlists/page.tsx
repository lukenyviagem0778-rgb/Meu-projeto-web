import Link from "next/link";
import { PlaylistLoop } from "@/components/loops";
import { createServerSupabase } from "@/lib/supabase-server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function PlaylistsPage() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <>
        <div className="rounded-2xl border border-white/10 bg-black/25 p-12 text-center">
          <h1 className="text-xl font-bold text-white">Playlists</h1>
          <p className="mt-4 text-white/65">
            Inicia sessão para ver e criar as tuas playlists.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-xl bg-ap-primary px-6 py-2 font-semibold text-ap-text-primary transition hover:bg-ap-primary-hover"
          >
            Entrar
          </Link>
        </div>
      </>
    );
  }

  const dbUser = await prisma.user.findUnique({
    where: { email: user.email! },
    include: {
      playlists: { include: { _count: { select: { tracks: true } } } },
    },
  });

  const playlists = dbUser?.playlists ?? [];

  return (
    <>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-white">As tuas Playlists</h1>
          <p className="mt-2 text-white/55">
            Organiza as tuas músicas favoritas.
          </p>
        </div>
        <Link
          href="/playlists/new"
          className="rounded-xl bg-ap-primary px-4 py-2 font-semibold text-ap-text-primary transition hover:bg-ap-primary-hover hover:brightness-110"
        >
          Nova Playlist
        </Link>
      </div>

      {playlists.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-black/25 p-12 text-center">
          <p className="text-white/65">Ainda não tens playlists.</p>
          <Link
            href="/playlists/new"
            className="mt-4 inline-block text-cyan-400 hover:underline"
          >
            Criar primeira playlist
          </Link>
        </div>
      ) : (
        <PlaylistLoop
          items={playlists}
          columns={3}
          emptyMessage="Ainda não tens playlists."
        />
      )}
    </>
  );
}
