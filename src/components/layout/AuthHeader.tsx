import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { HeaderSearchBar } from "@/components/layout/HeaderSearchBar";
import { NotificationsTrigger } from "@/components/notifications/NotificationsTrigger";
import { UserMenu } from "@/components/layout/UserMenu";
import { createServerSupabase } from "@/lib/supabase-server";
import { prisma } from "@/lib/db";

export async function AuthHeader() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  let notifCount = 0;
  if (user?.email) {
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email },
    });
    if (dbUser) {
      notifCount = await prisma.notification.count({
        where: { userId: dbUser.id, readAt: null },
      });
    }
  }

  const userName = user?.user_metadata?.full_name ?? user?.email ?? "Utilizador";
  const initials = userName
    .split(" ")
    .map((s: string) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-ap-border-subtle bg-ap-bg-overlay backdrop-blur-xl">
      <div className="flex w-full items-center justify-between gap-4 px-4 py-3 md:gap-6 md:px-6">
        <Link href="/">
          <Logo />
        </Link>

        <HeaderSearchBar />

        <div className="flex items-center gap-3">
          <NotificationsTrigger count={notifCount} />

          {user ? (
            <UserMenu userName={userName} initials={initials} />
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-ap-border-subtle bg-ap-bg-elevated px-4 py-2 text-sm text-ap-text-secondary transition hover:bg-ap-bg-input"
            >
              Entrar
            </Link>
          )}

          <button
            className="grid size-9 place-items-center rounded-full border border-ap-border-subtle bg-ap-bg-elevated text-ap-text-muted transition hover:bg-ap-bg-input md:hidden"
            aria-label="Menu"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
            >
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
