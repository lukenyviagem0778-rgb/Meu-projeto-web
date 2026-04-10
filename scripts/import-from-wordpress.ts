/**
 * Script de importação WordPress → Supabase
 *
 * Uso: npx tsx scripts/import-from-wordpress.ts conteudo/apathany-export-2026-03-17-064430.json
 *
 * Requer DATABASE_URL no .env
 */

import "dotenv/config";
import { readFileSync } from "fs";
import { resolve } from "path";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";

// Tipos do JSON exportado
interface WpPost {
  ID: number;
  post_title: string;
  post_content: string;
  post_excerpt: string;
  post_name: string;
  post_status: string;
  post_type: string;
  post_date: string;
  post_author: string;
  meta: Record<string, string[]>;
  taxonomies: Record<string, Array<{ term_id: number; name: string; slug: string }>>;
  featured_image: { url: string } | null;
}

interface WpUser {
  ID: number;
  user_login: string;
  user_email: string;
  display_name: string;
}

interface WpTerm {
  term_id: number;
  name: string;
  slug: string;
  taxonomy: string;
}

interface ExportData {
  content: WpPost[];
  users: WpUser[];
  terms: WpTerm[];
}

function metaVal(meta: Record<string, string[]>, key: string): string | null {
  const arr = meta?.[key];
  if (!Array.isArray(arr) || arr.length === 0) return null;
  const v = arr[0];
  return typeof v === "string" && v.trim() ? v.trim() : null;
}

function parseDuration(mmss: string | null): number | null {
  if (!mmss || typeof mmss !== "string") return null;
  const m = mmss.match(/^(\d+):(\d+)$/);
  if (!m) return null;
  return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
}

function extractYoutubeId(url: string | null): string | null {
  if (!url) return null;
  const m = url.match(
    /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/
  );
  return m ? m[1] : null;
}

function safeSlug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "sem-slug";
}

async function main() {
  const jsonPath = process.argv[2] || "conteudo/apathany-export-2026-03-17-064430.json";
  const absPath = resolve(process.cwd(), jsonPath);

  console.log("📂 Carregando:", absPath);
  const raw = readFileSync(absPath, "utf-8");
  const data: ExportData = JSON.parse(raw);

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL não definida no .env");
  }

  const pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter, log: ["error"] });

  const wpUserToUser = new Map<string, string>();
  const wpUserToArtist = new Map<string, string>();
  const genreSlugToId = new Map<string, string>();
  const categorySlugToId = new Map<string, string>();
  const usedEmails = new Set<string>();

  // 1. User admin padrão (fallback)
  let defaultUserId: string;
  let defaultArtistId: string;
  const adminEmail = "admin@apathany.com";
  let admin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!admin) {
    admin = await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Apathany Admin",
        role: "ADMIN",
      },
    });
    console.log("✅ User admin criado:", admin.email);
  }
  defaultUserId = admin.id;

  let defaultArtist = await prisma.artistProfile.findUnique({
    where: { userId: defaultUserId },
  });
  if (!defaultArtist) {
    defaultArtist = await prisma.artistProfile.create({
      data: {
        userId: defaultUserId,
        stageName: "Apathany",
      },
    });
    console.log("✅ ArtistProfile padrão criado");
  }
  defaultArtistId = defaultArtist.id;

  function ensureEmailUnique(email: string): string {
    if (!usedEmails.has(email)) {
      usedEmails.add(email);
      return email;
    }
    let n = 1;
    while (usedEmails.has(`${email}+${n}`)) n++;
    const e = `${email}+${n}`;
    usedEmails.add(e);
    return e;
  }

  // 2. Users e ArtistProfiles a partir do export
  const users = data.users || [];
  console.log(`📋 Processando ${users.length} utilizadores...`);
  for (let i = 0; i < users.length; i++) {
    const u = users[i];
    if ((i + 1) % 50 === 0) console.log(`   ... ${i + 1}/${users.length}`);
    const wpId = String(u.ID);
    const email = ensureEmailUnique(u.user_email || `user-${wpId}@apathany.import`);
    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: u.display_name || u.user_login,
          role: "ARTIST",
        },
      });
    }
    wpUserToUser.set(wpId, user.id);

    let artist = await prisma.artistProfile.findUnique({
      where: { userId: user.id },
    });
    if (!artist) {
      artist = await prisma.artistProfile.create({
        data: {
          userId: user.id,
          stageName: u.display_name || u.user_login || "Artista",
        },
      });
    }
    wpUserToArtist.set(wpId, artist.id);
  }
  console.log(`✅ ${data.users?.length || 0} utilizadores mapeados`);

  // 3. Genres (track_genre)
  for (const t of data.terms || []) {
    if (t.taxonomy !== "track_genre") continue;
    let g = await prisma.genre.findUnique({ where: { slug: t.slug } });
    if (!g) {
      g = await prisma.genre.create({
        data: { name: t.name.replace(/&amp;/g, "&"), slug: t.slug },
      });
    }
    genreSlugToId.set(t.slug, g.id);
  }
  console.log(`✅ ${genreSlugToId.size} géneros`);

  // 4. BlogCategories (category)
  for (const t of data.terms || []) {
    if (t.taxonomy !== "category") continue;
    let c = await prisma.blogCategory.findUnique({ where: { slug: t.slug } });
    if (!c) {
      c = await prisma.blogCategory.create({
        data: { name: t.name.replace(/&amp;/g, "&"), slug: t.slug },
      });
    }
    categorySlugToId.set(t.slug, c.id);
  }
  console.log(`✅ ${categorySlugToId.size} categorias de blog`);

  function getArtistId(wpAuthorId: string): string {
    return wpUserToArtist.get(wpAuthorId) ?? defaultArtistId;
  }

  function getUserId(wpAuthorId: string): string {
    return wpUserToUser.get(wpAuthorId) ?? defaultUserId;
  }

  let tracksCreated = 0;
  let tracksSkipped = 0;
  let videosCreated = 0;
  let videosSkipped = 0;
  let postsCreated = 0;
  let postsSkipped = 0;

  // 5. Tracks
  const trackItems = (data.content || []).filter((p) => p.post_type === "track");
  console.log(`📋 Processando ${trackItems.length} tracks...`);
  for (let i = 0; i < trackItems.length; i++) {
    const p = trackItems[i];
    if ((i + 1) % 50 === 0) console.log(`   ... ${i + 1}/${trackItems.length}`);
    const audioUrl = metaVal(p.meta, "stream");
    if (!audioUrl) {
      tracksSkipped++;
      continue;
    }
    if (p.post_status !== "publish") {
      tracksSkipped++;
      continue;
    }

    const existing = await prisma.track.findFirst({
      where: { title: p.post_title },
    });
    if (existing) {
      tracksSkipped++;
      continue;
    }

    const genreSlug = p.taxonomies?.track_genre?.[0]?.slug;
    const genreId = genreSlug ? genreSlugToId.get(genreSlug) ?? null : null;
    const coverUrl = p.featured_image?.url ?? null;
    const duration = parseDuration(metaVal(p.meta, "duration"));
    const artistId = getArtistId(String(p.post_author));
    const classificationRaw =
      metaVal(p.meta, "class") ?? metaVal(p.meta, "classc");
    const classification =
      classificationRaw && ["top", "entra", "best"].includes(classificationRaw)
        ? classificationRaw
        : undefined;

    try {
      await prisma.track.create({
        data: {
          title: p.post_title,
          artistId,
          genreId: genreId ?? undefined,
          audioUrl,
          coverUrl,
          durationSec: duration ?? undefined,
          classification,
          publishedAt: p.post_date && p.post_date !== "0000-00-00 00:00:00"
            ? new Date(p.post_date)
            : new Date(),
          playsCount: 0,
        },
      });
      tracksCreated++;
    } catch (e) {
      tracksSkipped++;
      console.warn("⚠️ Track ignorado:", p.post_title, (e as Error).message);
    }
  }
  console.log(`✅ Tracks: ${tracksCreated} criados, ${tracksSkipped} ignorados`);

  // 6. Videos
  const videoItems = (data.content || []).filter((p) => p.post_type === "video");
  console.log(`📋 Processando ${videoItems.length} vídeos...`);
  for (let i = 0; i < videoItems.length; i++) {
    const p = videoItems[i];
    if ((i + 1) % 30 === 0) console.log(`   ... ${i + 1}/${videoItems.length}`);
    const videoUrl = metaVal(p.meta, "post_youtube_url");
    if (!videoUrl) {
      videosSkipped++;
      continue;
    }
    if (p.post_status !== "publish") {
      videosSkipped++;
      continue;
    }

    const ytId = extractYoutubeId(videoUrl);
    const thumbnailUrl = ytId
      ? `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`
      : (p.featured_image?.url ?? null);

    const existing = await prisma.video.findFirst({
      where: { title: p.post_title },
    });
    if (existing) {
      videosSkipped++;
      continue;
    }

    const category =
      p.taxonomies?.video_cat?.[0]?.name?.replace(/&amp;/g, "&") ?? null;
    const artistId = getArtistId(String(p.post_author));

    try {
      await prisma.video.create({
        data: {
          title: p.post_title,
          artistId,
          videoUrl,
          thumbnailUrl,
          category,
          publishedAt:
            p.post_date && p.post_date !== "0000-00-00 00:00:00"
              ? new Date(p.post_date)
              : new Date(),
          viewsCount: 0,
        },
      });
      videosCreated++;
    } catch (e) {
      videosSkipped++;
      console.warn("⚠️ Video ignorado:", p.post_title, (e as Error).message);
    }
  }
  console.log(`✅ Videos: ${videosCreated} criados, ${videosSkipped} ignorados`);

  // 7. BlogPosts (post)
  const postItems = (data.content || []).filter((p) => p.post_type === "post");
  console.log(`📋 Processando ${postItems.length} posts do blog...`);
  for (let i = 0; i < postItems.length; i++) {
    const p = postItems[i];
    if ((i + 1) % 50 === 0) console.log(`   ... ${i + 1}/${postItems.length}`);
    const slug = p.post_name ? safeSlug(p.post_name) : `post-${p.ID}`;
    const existing = await prisma.blogPost.findUnique({ where: { slug } });
    if (existing) {
      postsSkipped++;
      continue;
    }

    const authorId = getUserId(String(p.post_author));
    const status = p.post_status === "publish" ? "PUBLISHED" : "DRAFT";
    const coverImageUrl = p.featured_image?.url ?? null;

    try {
      const post = await prisma.blogPost.create({
        data: {
          title: p.post_title,
          slug,
          content: p.post_content || "",
          excerpt: p.post_excerpt || null,
          coverImageUrl,
          status,
          authorId,
          publishedAt:
            status === "PUBLISHED" &&
            p.post_date &&
            p.post_date !== "0000-00-00 00:00:00"
              ? new Date(p.post_date)
              : null,
        },
      });

      const cats = p.taxonomies?.category ?? [];
      for (const c of cats) {
        const catId = categorySlugToId.get(c.slug);
        if (catId) {
          await prisma.blogPostCategory.create({
            data: { postId: post.id, categoryId: catId },
          });
        }
      }
      postsCreated++;
    } catch (e) {
      postsSkipped++;
      console.warn("⚠️ BlogPost ignorado:", p.post_title, (e as Error).message);
    }
  }
  console.log(`✅ BlogPosts: ${postsCreated} criados, ${postsSkipped} ignorados`);

  await pool.end();
  console.log("\n🎉 Importação concluída.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
