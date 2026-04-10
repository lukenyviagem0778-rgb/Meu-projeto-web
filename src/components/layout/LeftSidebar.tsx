"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayout } from "@/contexts/LayoutContext";

const navItems = [
  { href: "/", label: "Explorar", icon: HomeIcon },
  { href: "/blog", label: "Novidades", icon: NewspaperIcon },
  { href: "/musicas", label: "Músicas", icon: MusicIcon },
  { href: "/playlists", label: "Playlists", icon: ListIcon },
  { href: "/videos", label: "Vídeos", icon: VideoIcon },
];

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 22V12h6v10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NewspaperIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v12z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 8h10M7 12h10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MusicIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M9 18V5l12-2v13"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="6" cy="18" r="3" stroke="currentColor" strokeWidth="2" />
      <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function ListIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function VideoIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M23 7l-7 5 7 5V7z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="1"
        y="5"
        width="15"
        height="14"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChevronLeftIcon({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M15 18l-6-6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon({ className }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      <path
        d="M9 18l6-6-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LeftSidebar() {
  const pathname = usePathname();
  const { leftSidebarCollapsed, toggleLeftSidebar } = useLayout();

  return (
    <aside
      className={`hidden min-h-0 shrink-0 flex-col overflow-hidden border-r border-ap-border-subtle bg-ap-bg-elevated pt-14 transition-[width] duration-200 ease-out lg:flex ${
        leftSidebarCollapsed ? "w-16" : "w-56"
      }`}
    >
      <div className="min-h-0 flex-1 overflow-y-auto py-4">
        <nav className="flex flex-col gap-1 px-3">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/"
                ? pathname === "/"
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive
                    ? "bg-ap-bg-input text-ap-text-primary"
                    : "text-ap-text-muted hover:bg-ap-bg-input hover:text-ap-text-primary"
                } ${leftSidebarCollapsed ? "justify-center px-2" : ""}`}
                title={leftSidebarCollapsed ? label : undefined}
              >
                <Icon
                  className={`shrink-0 ${isActive ? "text-ap-primary" : ""}`}
                />
                {!leftSidebarCollapsed && <span>{label}</span>}
              </Link>
            );
          })}
          <Link
            href="/playlists/new"
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ap-text-muted transition hover:bg-ap-bg-input hover:text-ap-text-primary ${
              leftSidebarCollapsed ? "justify-center px-2" : ""
            }`}
            title={leftSidebarCollapsed ? "Criar Playlist" : undefined}
          >
            <PlusIcon className="shrink-0" />
            {!leftSidebarCollapsed && <span>Criar Playlist</span>}
          </Link>
        </nav>
      </div>

      <div className="border-t border-ap-border-subtle p-2">
        <button
          type="button"
          onClick={toggleLeftSidebar}
          className="flex w-full items-center justify-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ap-text-muted transition hover:bg-ap-bg-input hover:text-ap-text-primary"
          aria-label={
            leftSidebarCollapsed ? "Expandir barra lateral" : "Recolher barra lateral"
          }
        >
          {leftSidebarCollapsed ? (
            <ChevronRightIcon />
          ) : (
            <>
              <ChevronLeftIcon />
              <span>Recolher</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
