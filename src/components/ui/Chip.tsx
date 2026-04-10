import Link from "next/link";
import { cn } from "@/lib/cn";

export function Chip({
  children,
  className,
  href,
}: {
  children: React.ReactNode;
  className?: string;
  href?: string;
}) {
  const baseClass =
    "inline-flex items-center gap-2 rounded-full border border-ap-border-subtle bg-ap-bg-elevated px-4 py-2 text-sm text-ap-text-secondary backdrop-blur transition hover:bg-ap-bg-input";

  if (href) {
    return (
      <Link href={href} className={cn(baseClass, className)}>
        {children}
      </Link>
    );
  }

  return <span className={cn(baseClass, className)}>{children}</span>;
}

