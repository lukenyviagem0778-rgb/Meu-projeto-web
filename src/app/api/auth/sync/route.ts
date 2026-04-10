import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase-server";
import { prisma } from "@/lib/db";

export async function POST() {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const name = user.user_metadata?.full_name ?? null;
    const dbUser = await prisma.user.upsert({
      where: { email: user.email },
      create: {
        email: user.email,
        name,
      },
      update: { name },
    });

    return NextResponse.json({ ok: true, user: { id: dbUser.id, email: dbUser.email, name: dbUser.name } });
  } catch (e) {
    return NextResponse.json({ error: "Erro ao sincronizar utilizador" }, { status: 500 });
  }
}
