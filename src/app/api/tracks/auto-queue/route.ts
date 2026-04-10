import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const DEFAULT_LIMIT = 5;
const MAX_LIMIT = 20;

function parseIds(param: string | null): string[] {
  if (!param || typeof param !== "string") return [];
  return param
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function toTrackForPlayer(t: {
  id: string;
  title: string;
  audioUrl: string;
  coverUrl: string | null;
  durationSec: number | null;
  artist: { stageName: string };
}) {
  return {
    id: t.id,
    title: t.title,
    audioUrl: t.audioUrl,
    coverUrl: t.coverUrl,
    durationSec: t.durationSec,
    artist: { stageName: t.artist.stageName },
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Math.min(
      Math.max(1, parseInt(searchParams.get("limit") ?? "", 10) || DEFAULT_LIMIT),
      MAX_LIMIT
    );
    const exclude = parseIds(searchParams.get("exclude"));
    const recentlyPlayed = parseIds(searchParams.get("recentlyPlayed"));
    const currentTrackId = searchParams.get("currentTrackId")?.trim() || null;
    const strategy = (searchParams.get("strategy") || "mixed") as
      | "curated"
      | "similar"
      | "mixed";

    const excludeAll = [...new Set([...exclude, ...recentlyPlayed])];

    const whereBase = {
      id: excludeAll.length > 0 ? { notIn: excludeAll } : undefined,
    };

    let currentTrack: { genreId: string | null; artistId: string } | null = null;
    if (currentTrackId) {
      const t = await prisma.track.findUnique({
        where: { id: currentTrackId },
        select: { genreId: true, artistId: true },
      });
      currentTrack = t;
    }

    const result: Array<{
      id: string;
      title: string;
      audioUrl: string;
      coverUrl: string | null;
      durationSec: number | null;
      artist: { stageName: string };
    }> = [];
    const usedIds = new Set<string>();

    if (strategy === "curated" || strategy === "mixed") {
      const curatedCount = strategy === "curated" ? limit : Math.min(3, limit);
      const curated = await prisma.track.findMany({
        where: {
          ...whereBase,
          classification: "top",
        },
        take: curatedCount,
        include: { artist: { select: { stageName: true } } },
        orderBy: { playsCount: "desc" },
      });

      for (const t of curated) {
        result.push(t);
        usedIds.add(t.id);
      }
    }

    const remaining = limit - result.length;
    if (remaining <= 0) {
      return NextResponse.json(
        result.slice(0, limit).map(toTrackForPlayer)
      );
    }

    const excludeWithResult =
      excludeAll.length > 0 || usedIds.size > 0
        ? { notIn: [...excludeAll, ...usedIds] }
        : undefined;

    if (strategy === "similar" || (strategy === "mixed" && currentTrack)) {
      const similarCount = Math.min(2, remaining);
      const similarWhere: Record<string, unknown> = {
        id: excludeWithResult,
      };

      if (currentTrack?.genreId) {
        similarWhere.genreId = currentTrack.genreId;
      } else if (currentTrack?.artistId) {
        similarWhere.artistId = currentTrack.artistId;
      }

      const similar = await prisma.track.findMany({
        where: similarWhere,
        take: similarCount,
        include: { artist: { select: { stageName: true } } },
        orderBy: { playsCount: "desc" },
      });

      for (const t of similar) {
        result.push(t);
        usedIds.add(t.id);
      }
    }

    const stillRemaining = limit - result.length;
    if (stillRemaining > 0) {
      const fallback = await prisma.track.findMany({
        where: {
          id:
            excludeAll.length > 0 || usedIds.size > 0
              ? { notIn: [...excludeAll, ...usedIds] }
              : undefined,
        },
        take: stillRemaining,
        include: { artist: { select: { stageName: true } } },
        orderBy: [{ playsCount: "desc" }, { publishedAt: "desc" }],
      });

      for (const t of fallback) {
        result.push(t);
      }
    }

    const shuffled = result.sort(() => Math.random() - 0.5);
    return NextResponse.json(shuffled.map(toTrackForPlayer));
  } catch (e) {
    console.error("[auto-queue]", e);
    return NextResponse.json(
      { error: "Failed to fetch auto-queue" },
      { status: 500 }
    );
  }
}
