import Link from "next/link";

function formatDate(d: Date | null) {
  if (!d) return "";
  return new Intl.DateTimeFormat("pt-PT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(d));
}

interface BlogPostCardProps {
  post: {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    coverImageUrl: string | null;
    publishedAt: Date | null;
    categories?: Array<{ category: { name: string } }>;
  };
  layout?: "grid" | "horizontal";
}

export function BlogPostCard({ post, layout = "horizontal" }: BlogPostCardProps) {
  const categoryNames = post.categories?.map((pc) => pc.category.name) ?? [];

  if (layout === "grid") {
    return (
      <Link
        href={`/blog/${post.slug}`}
        className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-black/20 transition hover:bg-black/35"
      >
        <div className="aspect-video w-full overflow-hidden">
          {post.coverImageUrl ? (
            <img
              alt=""
              src={post.coverImageUrl}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/10 to-white/5">
              <span className="text-sm text-white/40">NEWS</span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-4">
          <h2 className="font-semibold text-white transition group-hover:text-cyan-400/90">
            {post.title}
          </h2>
          {post.excerpt && (
            <p className="mt-1 line-clamp-2 flex-1 text-sm text-white/55">
              {post.excerpt}
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-white/45">
            {post.publishedAt && (
              <span>{formatDate(post.publishedAt)}</span>
            )}
            {categoryNames.length > 0 && (
              <>
                <span>·</span>
                {categoryNames.map((name) => (
                  <span key={name}>{name}</span>
                ))}
              </>
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col gap-4 overflow-hidden rounded-2xl border border-white/10 bg-black/20 p-4 transition hover:bg-black/35 sm:flex-row"
    >
      <div className="aspect-video w-full shrink-0 overflow-hidden rounded-xl sm:w-64">
        {post.coverImageUrl ? (
          <img
            alt=""
            src={post.coverImageUrl}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-white/10 to-white/5">
            <span className="text-sm text-white/40">NEWS</span>
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold text-white transition group-hover:text-cyan-400/90">
          {post.title}
        </h2>
        {post.excerpt && (
          <p className="mt-1 line-clamp-2 text-sm text-white/55">
            {post.excerpt}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-white/45">
          {post.publishedAt && (
            <span>{formatDate(post.publishedAt)}</span>
          )}
          {categoryNames.length > 0 && (
            <>
              <span>·</span>
              {categoryNames.map((name) => (
                <span key={name}>{name}</span>
              ))}
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
