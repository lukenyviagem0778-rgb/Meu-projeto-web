import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      author: true,
      categories: { include: { category: true } },
    },
  });

  if (!post) notFound();

  function formatDate(d: Date | null) {
    if (!d) return "";
    return new Intl.DateTimeFormat("pt-PT", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(d));
  }

  return (
    <>
      <Link
        href="/blog"
        className="mb-6 inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white"
      >
        ← Voltar ao Blog
      </Link>

      <article className="max-w-3xl">
        <header>
          <h1 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
            {post.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-white/55">
            <span>Por {post.author.name ?? post.author.email}</span>
            {post.publishedAt && (
              <>
                <span>·</span>
                <time dateTime={post.publishedAt.toISOString()}>
                  {formatDate(post.publishedAt)}
                </time>
              </>
            )}
            {post.categories.length > 0 && (
              <>
                <span>·</span>
                {post.categories.map((pc) => (
                  <span key={pc.categoryId}>{pc.category.name}</span>
                ))}
              </>
            )}
          </div>
        </header>

        {post.coverImageUrl && (
          <div className="relative mt-6 aspect-video overflow-hidden rounded-2xl">
            <img
              src={post.coverImageUrl}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div
          className="mt-8 space-y-4 text-white/80 [&_p]:leading-relaxed [&_a]:text-cyan-400 [&_a]:underline [&_a:hover]:text-cyan-300 [&_ul]:list-inside [&_ul]:list-disc [&_ol]:list-inside [&_ol]:list-decimal [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:text-lg"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>
    </>
  );
}
