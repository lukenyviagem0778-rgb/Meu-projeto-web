import { forwardRef } from "react";
import { cn } from "@/lib/cn";

export type InputVariant = "default" | "compact";

const variantStyles: Record<InputVariant, string> = {
  default:
    "rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-base placeholder:text-white/40 focus:border-ap-primary focus:outline-none",
  compact:
    "rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm placeholder:text-white/40 focus:border-ap-primary focus:outline-none hover:bg-white/10",
};

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ variant = "default", className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full text-white/90 transition",
          variantStyles[variant],
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
