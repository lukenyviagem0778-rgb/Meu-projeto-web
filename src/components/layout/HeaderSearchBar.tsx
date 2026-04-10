"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function HeaderSearchBar() {
  const [q, setQ] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = q.trim();
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="hidden md:block md:flex-1 md:max-w-xs">
      <div className="flex items-center gap-2 rounded-full border border-ap-border-subtle bg-ap-bg-elevated px-3 py-2 transition hover:bg-ap-bg-input">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="shrink-0 text-ap-text-faint"
          aria-hidden
        >
          <path d="M10.5 19a8.5 8.5 0 100-17 8.5 8.5 0 000 17z" />
          <path d="M22 22l-4.35-4.35" strokeLinecap="round" />
        </svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Pesquisar..."
          className="min-w-0 flex-1 bg-transparent text-sm text-ap-text-secondary outline-none placeholder:text-ap-text-faint"
        />
      </div>
    </form>
  );
}
