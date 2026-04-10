import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ tracks: [], videos: [], posts: [] });
  }

  const [tracks, videos, posts] = await Promise.all([
    prisma.track.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { artist: { stageName: { contains: q, mode: "insensitive" } } },
        ],
      },
      take: 10,
      include: { artist: true, genre: true },
    }),
    prisma.video.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { artist: { stageName: { contains: q, mode: "insensitive" } } },
        ],
      },
      take: 10,
      include: { artist: true },
    }),
    prisma.blogPost.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { excerpt: { contains: q, mode: "insensitive" } },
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

  return NextResponse.json({ tracks, videos, posts });
}
