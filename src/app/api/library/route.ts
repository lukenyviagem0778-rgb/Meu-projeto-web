import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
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

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") ?? "musicas";
    const sort = searchParams.get("sort") ?? "recent";

    if (filter === "musicas") {
      let tracks: { id: string; title: string; coverUrl: string | null; artist: string }[] = [];

      if (sort === "recent") {
        // "Recentes" = músicas tocadas recentemente (do PlayHistory)
        const history = await prisma.playHistory.findMany({
          where: { userId: dbUser.id },
          orderBy: { playedAt: "desc" },
          take: 50,
          include: {
            track: {
              include: {
                artist: { select: { stageName: true } },
              },
            },
          },
        });
        const seen = new Set<string>();
        const seenTracks: typeof tracks = [];
        for (const h of history) {
          if (!seen.has(h.trackId)) {
            seen.add(h.trackId);
            seenTracks.push({
              id: h.track.id,
              title: h.track.title,
              coverUrl: h.track.coverUrl,
              artist: h.track.artist.stageName,
            });
          }
        }
        tracks = seenTracks;
      } else {
        // Outras ordenações: músicas das playlists do utilizador
        const playlists = await prisma.playlist.findMany({
          where: { ownerId: dbUser.id },
          include: {
            tracks: {
              include: {
                track: {
                  include: {
                    artist: { select: { stageName: true } },
                  },
                },
              },
            },
          },
        });

        const trackMap = new Map<
          string,
          { id: string; title: string; coverUrl: string | null; artist: string }
        >();
        for (const p of playlists) {
          for (const pt of p.tracks) {
            const t = pt.track;
            if (!trackMap.has(t.id)) {
              trackMap.set(t.id, {
                id: t.id,
                title: t.title,
                coverUrl: t.coverUrl,
                artist: t.artist.stageName,
              });
            }
          }
        }

        tracks = Array.from(trackMap.values());
        if (sort === "alphabetical") {
          tracks.sort((a, b) => a.title.localeCompare(b.title));
        }
      }

      return NextResponse.json({
        tracks: tracks.map((t) => ({
          id: t.id,
          title: t.title,
          coverUrl: t.coverUrl,
          artist: t.artist,
          type: "track" as const,
        })),
        playlists: [],
        artists: [],
        albums: [],
      });
    }

    if (filter === "playlists") {
      const playlists = await prisma.playlist.findMany({
        where: { ownerId: dbUser.id },
        orderBy:
          sort === "alphabetical"
            ? { title: "asc" }
            : sort === "recentlyAdded"
              ? { createdAt: "desc" }
              : { updatedAt: "desc" },
        include: {
          _count: { select: { tracks: true } },
        },
      });

      return NextResponse.json({
        tracks: [],
        playlists: playlists.map((p) => ({
          id: p.id,
          title: p.title,
          coverUrl: p.coverUrl,
          tracksCount: p._count.tracks,
          type: "playlist" as const,
        })),
        artists: [],
        albums: [],
      });
    }

    if (filter === "artists") {
      const playlists = await prisma.playlist.findMany({
        where: { ownerId: dbUser.id },
        include: {
          tracks: {
            include: {
              track: {
                include: {
                  artist: { select: { id: true, stageName: true, coverImage: true } },
                },
              },
            },
          },
        },
      });

      const artistMap = new Map<
        string,
        { id: string; stageName: string; coverImage: string | null }
      >();
      for (const p of playlists) {
        for (const pt of p.tracks) {
          const a = pt.track.artist;
          if (!artistMap.has(a.id)) {
            artistMap.set(a.id, {
              id: a.id,
              stageName: a.stageName,
              coverImage: a.coverImage,
            });
          }
        }
      }

      const artists = Array.from(artistMap.values());
      if (sort === "alphabetical") {
        artists.sort((a, b) => a.stageName.localeCompare(b.stageName));
      }

      return NextResponse.json({
        tracks: [],
        playlists: [],
        artists: artists.map((a) => ({
          id: a.id,
          title: a.stageName,
          coverUrl: a.coverImage,
          type: "artist" as const,
        })),
        albums: [],
      });
    }

    if (filter === "albums") {
      const playlists = await prisma.playlist.findMany({
        where: { ownerId: dbUser.id },
        include: {
          tracks: {
            include: {
              track: {
                select: {
                  album: true,
                  coverUrl: true,
                  artist: { select: { stageName: true } },
                },
              },
            },
          },
        },
      });

      const albumMap = new Map<
        string,
        { album: string; coverUrl: string | null; artist: string }
      >();
      for (const p of playlists) {
        for (const pt of p.tracks) {
          const t = pt.track;
          const key = t.album?.trim() || `Sem álbum - ${t.artist.stageName}`;
          if (!albumMap.has(key)) {
            albumMap.set(key, {
              album: t.album || "Sem álbum",
              coverUrl: t.coverUrl,
              artist: t.artist.stageName,
            });
          }
        }
      }

      const albums = Array.from(albumMap.entries()).map(([key, v]) => ({
        id: key,
        title: v.album,
        coverUrl: v.coverUrl,
        artist: v.artist,
        type: "album" as const,
      }));

      if (sort === "alphabetical") {
        albums.sort((a, b) => a.title.localeCompare(b.title));
      }

      return NextResponse.json({
        tracks: [],
        playlists: [],
        artists: [],
        albums,
      });
    }

    return NextResponse.json({
      tracks: [],
      playlists: [],
      artists: [],
      albums: [],
    });
  } catch (e) {
    return NextResponse.json(
      { error: "Erro ao obter biblioteca" },
      { status: 500 }
    );
  }
}
