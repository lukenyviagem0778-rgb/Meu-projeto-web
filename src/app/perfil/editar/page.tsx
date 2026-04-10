import Link from "next/link";

export const dynamic = "force-dynamic";

export default function EditarPerfilPage() {
  return (
    <>
      <div className="mb-8">
        <Link
          href="/perfil"
          className="mb-4 inline-block text-sm text-white/55 transition hover:text-white"
        >
          ← Voltar ao Perfil
        </Link>
        <h1 className="text-3xl font-extrabold text-white">
          Editar Perfil
        </h1>
        <p className="mt-2 text-white/55">
          Em breve: formulário para alterar nome, avatar e outras opções.
        </p>
      </div>
    </>
  );
}
