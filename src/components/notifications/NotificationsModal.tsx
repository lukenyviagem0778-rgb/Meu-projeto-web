"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface NotificationsModalProps {
  open: boolean;
  onClose: () => void;
}

interface NotificationItem {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
}

export function NotificationsModal({ open, onClose }: NotificationsModalProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch("/api/notifications", { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) return [];
        const data = await res.json();
        setNotifications(Array.isArray(data) ? data : []);
      })
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [open]);

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div
        className="fixed right-6 top-[72px] z-50 w-80 max-h-[70vh] overflow-hidden rounded-2xl border border-white/10 bg-black/90 shadow-xl backdrop-blur-xl flex flex-col"
        role="dialog"
        aria-label="Notificações"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="font-semibold text-white">Notificações</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Fechar"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-2">
          {loading ? (
            <div className="py-8 text-center text-sm text-white/50">
              A carregar…
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-8 text-center text-sm text-white/50">
              Sem notificações no momento.
            </div>
          ) : (
            <ul className="space-y-1">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className="rounded-lg border border-white/5 bg-white/5 px-3 py-2 text-sm"
                >
                  <div className="text-white/90">
                    {n.type === "new_track"
                      ? (n.payload as { title?: string })?.title
                        ? `Nova música: ${(n.payload as { title: string }).title}`
                        : "Nova música disponível"
                      : String((n.payload as { message?: string })?.message ?? n.type)}
                  </div>
                  <div className="mt-1 text-xs text-white/45">
                    {new Date(n.createdAt).toLocaleDateString("pt-PT", {
                      day: "numeric",
                      month: "short",
                    })}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-white/10 p-2">
          <Link
            href="/notificacoes"
            onClick={onClose}
            className="block rounded-lg px-3 py-2 text-center text-sm text-ap-primary transition hover:bg-white/5"
          >
            Ver todas
          </Link>
        </div>
      </div>
    </>
  );
}
