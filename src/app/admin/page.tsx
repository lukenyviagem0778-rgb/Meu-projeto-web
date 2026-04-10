import Link from "next/link";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">
          Painel Admin
        </h1>
        <p className="mt-2 text-white/55">
          Em breve: gestão de conteúdo, utilizadores e configurações.
        </p>
      </div>
      <Link
        href="/"
        className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:bg-white/10"
      >
        Voltar à página inicial
      </Link>
    </>
  );
}
