export const dynamic = "force-dynamic";

export default function NotificacoesPage() {
  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-white">Notificações</h1>
        <p className="mt-2 text-white/55">As tuas notificações aparecerão aqui.</p>
      </div>
      <div className="rounded-2xl border border-white/10 bg-black/25 p-12 text-center text-white/65">
        Sem notificações no momento.
      </div>
    </>
  );
}
