import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary:
    "tc-gradient text-white border border-transparent shadow-md shadow-tc-deep/25 hover:brightness-110 active:brightness-95",
  secondary:
    "bg-tc-surface text-tc-text border border-tc-border hover:bg-tc-hover hover:border-tc-mint/30",
  ghost:
    "bg-transparent text-tc-text hover:bg-tc-hover border-transparent",
  danger:
    "bg-tc-danger text-white hover:brightness-110 border border-transparent",
};

export function Button({
  className,
  variant = "secondary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-200 disabled:opacity-50",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
