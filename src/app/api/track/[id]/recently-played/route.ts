import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createServerSupabase } from "@/lib/supabase-server";

/**
 * Regista uma música como "tocada recentemente" para o utilizador autenticado.
 * Chamado quando o utilizador começa a reproduzir uma faixa (incluindo se saltar antes do fim).
 */
export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ ok: true }); // Não autenticado = ignorar silenciosamente
    }

    const dbUser = await prisma.user.findUnique({
      where: { email: user.email },
    });
    if (!dbUser) return NextResponse.json({ ok: true });

    await prisma.playHistory.create({
      data: {
        userId: dbUser.id,
        trackId: id,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true }); // Falha silenciosa
  }
}
