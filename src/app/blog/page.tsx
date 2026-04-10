import { PostLoop } from "@/components/loops";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: {
      categories: { include: { category: true } },
    },
  });

  return (
    <>
      <div className="mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Blog
          </h1>
        </div>
        <p className="mt-2 text-white/55">
          Novidades, tendências e editorial.
        </p>
      </div>

      <PostLoop
        items={posts}
        layout="list"
        listGap="lg"
        emptyMessage="Nenhum post publicado ainda."
      />
    </>
  );
}
