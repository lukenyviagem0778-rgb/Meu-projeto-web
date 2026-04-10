"use client";

interface PlayPauseIconProps {
  playing: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: 14,
  md: 20,
  lg: 28,
} as const;

export function PlayPauseIcon({
  playing,
  size = "lg",
  className = "",
}: PlayPauseIconProps) {
  const s = SIZES[size];

  if (playing) {
    return (
      <svg
        width={s}
        height={s}
        viewBox="0 0 24 24"
        fill="currentColor"
        className={`block shrink-0 -translate-x-0.5 ${className}`}
        aria-hidden
      >
        <rect x="6" y="4" width="4" height="16" rx="1" />
        <rect x="14" y="4" width="4" height="16" rx="1" />
      </svg>
    );
  }

  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`block shrink-0 -translate-x-0.5 ${className}`}
      aria-hidden
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
