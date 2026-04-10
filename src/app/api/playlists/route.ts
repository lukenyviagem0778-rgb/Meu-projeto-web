import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    let dbUser = await prisma.user.findUnique({
      where: { email: user.email },
    });
    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: {
          email: user.email,
          name: user.user_metadata?.full_name ?? null,
        },
      });
    }

    const playlists = await prisma.playlist.findMany({
      where: { ownerId: dbUser.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true },
    });

    return NextResponse.json(playlists);
  } catch (e) {
    return NextResponse.json(
      { error: "Erro ao obter playlists" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    let dbUser = await prisma.user.findUnique({
      where: { email: user.email },
    });
    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: {
          email: user.email,
          name: user.user_metadata?.full_name ?? null,
        },
      });
    }

    const body = await req.json();
    const { title, isPublic = true } = body;
    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "Título obrigatório" }, { status: 400 });
    }

    const playlist = await prisma.playlist.create({
      data: {
        title: title.trim(),
        isPublic: Boolean(isPublic),
        ownerId: dbUser.id,
      },
    });

    return NextResponse.json({ id: playlist.id });
  } catch (e) {
    return NextResponse.json(
      { error: "Erro ao criar playlist" },
      { status: 500 }
    );
  }
}
