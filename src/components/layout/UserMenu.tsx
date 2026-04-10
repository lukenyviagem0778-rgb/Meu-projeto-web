"use client";

import { useState } from "react";
import { UserMenuModal } from "./UserMenuModal";

interface UserMenuProps {
  userName: string;
  initials: string;
}

export function UserMenu({ userName, initials }: UserMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden items-center gap-3 rounded-full border border-ap-border-subtle bg-ap-bg-elevated py-1.5 pl-2 pr-4 text-sm text-ap-text-muted transition hover:bg-ap-bg-input md:flex"
        aria-expanded={open}
        aria-haspopup="true"
      >
        <div className="grid size-9 place-items-center overflow-hidden rounded-full bg-ap-bg-input">
          <span className="text-xs font-bold">{initials}</span>
        </div>
        <span className="max-w-44 truncate">{userName}</span>
      </button>
      <UserMenuModal
        open={open}
        onClose={() => setOpen(false)}
        userName={userName}
        initials={initials}
      />
    </>
  );
}
