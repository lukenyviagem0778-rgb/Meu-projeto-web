"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase-browser";

interface UserMenuModalProps {
  open: boolean;
  onClose: () => void;
  userName: string;
  initials: string;
}

export function UserMenuModal({
  open,
  onClose,
  userName,
  initials,
}: UserMenuModalProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    const supabase = createBrowserSupabase();
    await supabase.auth.signOut();
    onClose();
    router.refresh();
    router.push("/");
  };

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        className="fixed right-6 top-[72px] z-50 w-56 rounded-2xl border border-white/10 bg-black/90 p-2 shadow-xl backdrop-blur-xl"
        role="dialog"
        aria-label="Menu do utilizador"
      >
        <div className="flex items-center gap-3 rounded-xl px-3 py-2">
          <div className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-white/15 to-white/5">
            <span className="text-sm font-bold">{initials}</span>
          </div>
          <span className="truncate text-sm font-medium text-white/90">
            {userName}
          </span>
        </div>
        <div className="my-1 h-px bg-white/10" />
        <nav className="space-y-0.5">
          <Link
            href="/perfil"
            onClick={onClose}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            Perfil
          </Link>
          <Link
            href="/perfil/editar"
            onClick={onClose}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            Editar Perfil
          </Link>
          <Link
            href="/admin"
            onClick={onClose}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            Painel Admin
          </Link>
        </nav>
        <div className="my-1 h-px bg-white/10" />
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-400 transition hover:bg-red-500/10"
        >
          Sair
        </button>
      </div>
    </>
  );
}
