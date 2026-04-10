import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { prisma } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { email: user.email },
    });
    if (!dbUser) {
      return NextResponse.json({ error: "Utilizador não encontrado" }, { status: 404 });
    }

    const { id } = await params;
    const playlist = await prisma.playlist.findFirst({
      where: { id, ownerId: dbUser.id },
    });
    if (!playlist) {
      return NextResponse.json({ error: "Playlist não encontrada" }, { status: 404 });
    }

    const body = await req.json();
    const { trackId } = body;
    if (!trackId || typeof trackId !== "string") {
      return NextResponse.json({ error: "trackId obrigatório" }, { status: 400 });
    }

    const track = await prisma.track.findUnique({ where: { id: trackId } });
    if (!track) {
      return NextResponse.json({ error: "Música não encontrada" }, { status: 404 });
    }

    const maxOrder = await prisma.playlistTrack.findFirst({
      where: { playlistId: id },
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    await prisma.playlistTrack.upsert({
      where: {
        playlistId_trackId: { playlistId: id, trackId },
      },
      create: {
        playlistId: id,
        trackId,
        sortOrder: (maxOrder?.sortOrder ?? -1) + 1,
      },
      update: {},
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: "Erro ao adicionar à playlist" },
      { status: 500 }
    );
  }
}
