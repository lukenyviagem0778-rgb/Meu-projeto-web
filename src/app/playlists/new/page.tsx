import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase-server";
import { prisma } from "@/lib/db";
import { CreatePlaylistForm } from "./CreatePlaylistForm";

export const dynamic = "force-dynamic";

export default async function NewPlaylistPage() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let dbUser = await prisma.user.findUnique({
    where: { email: user.email! },
  });

  if (!dbUser) {
    dbUser = await prisma.user.create({
      data: {
        email: user.email!,
        name: user.user_metadata?.full_name ?? null,
      },
    });
  }

  return (
    <>
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-extrabold text-white">Nova Playlist</h1>
        <p className="mt-2 text-white/55">
          Dá um nome à tua playlist e adiciona músicas depois.
        </p>

        <CreatePlaylistForm ownerId={dbUser.id} />
      </div>
    </>
  );
}
