"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase-browser";

export function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createBrowserSupabase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });
      if (error) throw error;
      await fetch("/api/auth/sync", { method: "POST", credentials: "include" });
      setSuccess(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="mt-8 text-center">
        <h2 className="text-xl font-bold text-white">Verifica o teu email</h2>
        <p className="mt-4 text-white/70">
          Enviámos um link de confirmação para {email}. Clica no link para
          ativar a conta.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-xl bg-ap-primary px-6 py-2 font-semibold text-white transition hover:bg-ap-primary-hover"
        >
          Ir para Entrar
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/50 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-white/80">
          Nome
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white placeholder:text-white/40 focus:border-ap-primary focus:outline-none"
          placeholder="O teu nome"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-white/80">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white placeholder:text-white/40 focus:border-ap-primary focus:outline-none"
          placeholder="email@exemplo.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-white/80">
          Palavra-passe
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white placeholder:text-white/40 focus:border-ap-primary focus:outline-none"
          placeholder="Mín. 6 caracteres"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-ap-primary py-3 font-semibold text-white transition hover:brightness-110 disabled:opacity-50"
      >
        {loading ? "A criar conta…" : "Criar conta"}
      </button>

      <p className="text-center text-sm text-white/55">
        Já tens conta?{" "}
        <Link href="/login" className="text-cyan-400 hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  );
}
