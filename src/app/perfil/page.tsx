import Link from "next/link";

export const dynamic = "force-dynamic";

export default function PerfilPage() {
  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Perfil</h1>
        <p className="mt-2 text-white/55">
          Em breve: edita o teu perfil, avatar e preferências.
        </p>
      </div>
      <Link
        href="/perfil/editar"
        className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:bg-white/10"
      >
        Editar Perfil
      </Link>
    </>
  );
}
