import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-tc-border bg-tc-surface tc-glow transition-shadow duration-200 hover:shadow-[0_12px_32px_-12px_rgba(0,97,78,0.18)]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-tc-text">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-tc-muted">
            {description}
          </p>
        )}
        <div className="mt-3 h-0.5 w-16 rounded-full tc-gradient-h" />
      </div>
      {action}
    </div>
  );
}
