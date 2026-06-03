import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  trend,
  trendLabel,
  warn,
  highlight,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  trendLabel?: string;
  warn?: boolean;
  highlight?: boolean;
}) {
  const showWarn = warn && typeof value === "number" && value > 0;
  const trendUp = trend !== undefined && trend >= 0;

  return (
    <Card
      className={cn(
        "relative overflow-hidden p-5",
        highlight && "border-tc-mint/30 bg-gradient-to-br from-tc-surface to-tc-accent-soft/40"
      )}
    >
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-1",
          highlight ? "tc-gradient-h" : "bg-tc-green/80"
        )}
      />
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "rounded-xl p-2.5",
            highlight ? "tc-gradient shadow-sm" : "bg-tc-accent-soft"
          )}
        >
          <Icon
            className={cn(
              "h-5 w-5",
              highlight ? "text-white" : "text-tc-deep"
            )}
          />
        </div>
        {trend !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium",
              trendUp
                ? "bg-tc-success-soft text-tc-deep"
                : "bg-tc-danger-soft text-tc-danger"
            )}
          >
            {trendUp ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="mt-4 text-xs font-medium uppercase tracking-wider text-tc-muted">
        {label}
      </p>
      <p
        className={cn(
          "mt-1.5 text-3xl font-semibold tracking-tight tabular-nums",
          showWarn ? "text-tc-warning" : "text-tc-text"
        )}
      >
        {value}
      </p>
      {trendLabel && (
        <p className="mt-1 text-xs text-tc-placeholder">{trendLabel}</p>
      )}
    </Card>
  );
}
