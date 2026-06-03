import { cn } from "@/lib/utils";
import { InputHTMLAttributes } from "react";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-lg border border-tc-border bg-tc-surface px-3 py-2 text-sm text-tc-text placeholder:text-tc-placeholder outline-none transition-colors focus:border-tc-mint focus:ring-2 focus:ring-tc-mint/20",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full min-h-[80px] rounded-lg border border-tc-border bg-tc-surface px-3 py-2 text-sm text-tc-text placeholder:text-tc-placeholder outline-none transition-colors focus:border-tc-mint focus:ring-2 focus:ring-tc-mint/20",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-lg border border-tc-border bg-tc-surface px-3 py-2 text-sm text-tc-text outline-none transition-colors focus:border-tc-mint focus:ring-2 focus:ring-tc-mint/20",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
