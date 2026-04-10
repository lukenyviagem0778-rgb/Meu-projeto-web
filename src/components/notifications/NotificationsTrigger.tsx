"use client";

import { useState } from "react";
import { NotificationsModal } from "./NotificationsModal";

interface NotificationsTriggerProps {
  count: number;
}

export function NotificationsTrigger({ count }: NotificationsTriggerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative grid size-11 place-items-center rounded-full border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10"
        aria-label="Notificações"
      >
        <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-ap-primary px-1 text-[11px] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <path
            d="M18 8a6 6 0 10-12 0c0 7-3 7-3 7h18s-3 0-3-7"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.73 21a2 2 0 01-3.46 0"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <NotificationsModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
