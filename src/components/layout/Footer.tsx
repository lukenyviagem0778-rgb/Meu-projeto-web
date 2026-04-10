import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-ap-border-subtle bg-ap-bg-elevated">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-8 text-sm text-ap-text-muted md:flex-row md:items-center">
        <div>© {new Date().getFullYear()} APATHANY</div>
        <div className="flex items-center gap-6">
          <Link className="transition hover:text-ap-text-primary" href="/termos">
            Termos
          </Link>
          <Link className="transition hover:text-ap-text-primary" href="/privacidade">
            Privacidade
          </Link>
          <Link className="transition hover:text-ap-text-primary" href="/contacto">
            Contacto
          </Link>
        </div>
      </div>
    </footer>
  );
}
