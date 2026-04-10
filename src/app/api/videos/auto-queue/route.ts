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

function toVideoForPlayer(v: {
  id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string | null;
  artist: { stageName: string };
}) {
  return {
    id: v.id,
    title: v.title,
    videoUrl: v.videoUrl,
    thumbnailUrl: v.thumbnailUrl,
    artist: { stageName: v.artist.stageName },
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
    const currentVideoId = searchParams.get("currentVideoId")?.trim() || null;
    const strategy = (searchParams.get("strategy") || "mixed") as
      | "curated"
      | "similar"
      | "mixed";

    const excludeAll = [...new Set([...exclude, ...recentlyPlayed])];

    const whereBase = {
      id: excludeAll.length > 0 ? { notIn: excludeAll } : undefined,
    };

    let currentVideo: { artistId: string; category: string | null } | null = null;
    if (currentVideoId) {
      const v = await prisma.video.findUnique({
        where: { id: currentVideoId },
        select: { artistId: true, category: true },
      });
      currentVideo = v;
    }

    const result: Array<{
      id: string;
      title: string;
      videoUrl: string;
      thumbnailUrl: string | null;
      artist: { stageName: string };
    }> = [];
    const usedIds = new Set<string>();

    if (strategy === "curated" || strategy === "mixed") {
      const curatedCount = strategy === "curated" ? limit : Math.min(3, limit);
      const curated = await prisma.video.findMany({
        where: whereBase,
        take: curatedCount,
        include: { artist: { select: { stageName: true } } },
        orderBy: { viewsCount: "desc" },
      });

      for (const v of curated) {
        result.push(v);
        usedIds.add(v.id);
      }
    }

    const remaining = limit - result.length;
    if (remaining <= 0) {
      return NextResponse.json(
        result.slice(0, limit).map(toVideoForPlayer)
      );
    }

    const excludeWithResult =
      excludeAll.length > 0 || usedIds.size > 0
        ? { notIn: [...excludeAll, ...usedIds] }
        : undefined;

    if (strategy === "similar" || (strategy === "mixed" && currentVideo)) {
      const similarCount = Math.min(2, remaining);
      const similarWhere: Record<string, unknown> = {
        id: excludeWithResult,
      };

      if (currentVideo?.category) {
        similarWhere.category = currentVideo.category;
      } else if (currentVideo?.artistId) {
        similarWhere.artistId = currentVideo.artistId;
      }

      const similar = await prisma.video.findMany({
        where: similarWhere,
        take: similarCount,
        include: { artist: { select: { stageName: true } } },
        orderBy: { viewsCount: "desc" },
      });

      for (const v of similar) {
        result.push(v);
        usedIds.add(v.id);
      }
    }

    const stillRemaining = limit - result.length;
    if (stillRemaining > 0) {
      const fallback = await prisma.video.findMany({
        where: {
          id:
            excludeAll.length > 0 || usedIds.size > 0
              ? { notIn: [...excludeAll, ...usedIds] }
              : undefined,
        },
        take: stillRemaining,
        include: { artist: { select: { stageName: true } } },
        orderBy: [{ viewsCount: "desc" }, { publishedAt: "desc" }],
      });

      for (const v of fallback) {
        result.push(v);
      }
    }

    const shuffled = result.sort(() => Math.random() - 0.5);
    return NextResponse.json(shuffled.map(toVideoForPlayer));
  } catch (e) {
    console.error("[videos-auto-queue]", e);
    return NextResponse.json(
      { error: "Failed to fetch auto-queue" },
      { status: 500 }
    );
  }
}
