"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

export function SearchBar({
  placeholder = "Pesquisar músicas, artistas, álbuns…",
  defaultValue = "",
}: {
  placeholder?: string;
  defaultValue?: string;
}) {
  const [q, setQ] = useState(defaultValue);
  const router = useRouter();
  const actionHint = useMemo(() => (q.trim() ? "Enter" : ""), [q]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = q.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="group relative">
      <div className="absolute inset-0 rounded-[28px] bg-[radial-gradient(circle_at_20%_0%,var(--ap-secondary-muted),transparent_40%),radial-gradient(circle_at_100%_40%,var(--ap-primary-muted),transparent_45%)] opacity-70 blur-xl transition group-hover:opacity-100" />
      <div className="relative flex items-center gap-3 rounded-[28px] border border-ap-border-subtle bg-ap-bg-input px-5 py-4 backdrop-blur-xl">
        <div className="grid size-10 place-items-center rounded-full bg-ap-bg-elevated text-ap-text-muted">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M10.5 19C15.1944 19 19 15.1944 19 10.5C19 5.80558 15.1944 2 10.5 2C5.80558 2 2 5.80558 2 10.5C2 15.1944 5.80558 19 10.5 19Z"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M22 22L17.8 17.8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="h-12 w-full bg-transparent text-base text-ap-text-secondary outline-none placeholder:text-ap-text-faint"
        />

        <button
          type="submit"
          className="grid size-12 shrink-0 place-items-center rounded-full bg-ap-primary text-ap-text-primary shadow-ap-primary transition hover:bg-ap-primary-hover hover:brightness-110 active:scale-[0.98]"
          aria-label="Pesquisar"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M5 12H19"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M13 6L19 12L13 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {actionHint ? (
        <div className="pointer-events-none absolute right-20 top-1/2 hidden -translate-y-1/2 rounded-full border border-ap-border-subtle bg-ap-bg-elevated px-3 py-1 text-xs text-ap-text-muted backdrop-blur md:block">
          {actionHint}
        </div>
      ) : null}
    </form>
  );
}
