import Link from "next/link";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-ap-primary text-ap-text-primary shadow-ap-primary transition hover:bg-ap-primary-hover hover:brightness-110 active:scale-[0.98]",
  secondary:
    "border border-ap-border-subtle bg-ap-bg-elevated text-ap-text-secondary backdrop-blur transition hover:bg-ap-bg-input hover:text-ap-text-primary",
  ghost:
    "text-ap-text-muted transition hover:bg-ap-bg-elevated hover:text-ap-text-primary",
  outline:
    "border border-ap-border-strong bg-transparent text-ap-text-secondary transition hover:bg-ap-bg-elevated",
  danger:
    "bg-ap-error text-ap-text-primary transition hover:brightness-110 active:scale-[0.98]",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "rounded-lg px-3 py-1.5 text-sm",
  md: "rounded-xl px-4 py-2 text-sm",
  lg: "rounded-xl px-6 py-3 text-base font-semibold",
};

const baseStyles =
  "inline-flex items-center justify-center gap-2 font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ap-primary/50 disabled:opacity-50 disabled:pointer-events-none";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

export interface ButtonLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
      {...props}
    >
      {children}
    </Link>
  );
}
