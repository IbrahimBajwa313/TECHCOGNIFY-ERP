"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Package,
  FileWarning,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";
import { PageHeader, Card } from "@/components/ui/Card";
import {
  buildAlertItems,
  ALERT_SECTIONS,
  type AlertItem,
  type AlertType,
  type AlertsData,
} from "@/lib/alerts";
import { cn } from "@/lib/utils";

function AlertIcon({ type, className }: { type: AlertType; className?: string }) {
  if (type === "expired") {
    return <AlertTriangle className={cn("h-5 w-5 text-tc-danger", className)} />;
  }
  if (type === "low_stock") {
    return <Package className={cn("h-5 w-5 text-tc-warning", className)} />;
  }
  return <FileWarning className={cn("h-5 w-5 text-tc-mint", className)} />;
}

const sectionLinks: Record<AlertType, { href: string; label: string }> = {
  expired: { href: "/inventory", label: "View inventory" },
  low_stock: { href: "/inventory", label: "View inventory" },
  document: { href: "/documents", label: "View documents" },
};

export default function AlertsPage() {
  const [items, setItems] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/alerts");
      const data: AlertsData = await res.json();
      setItems(buildAlertItems(data));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 60000);
    return () => clearInterval(t);
  }, [refresh]);

  const grouped = useMemo(() => {
    const map: Record<AlertType, AlertItem[]> = {
      expired: [],
      low_stock: [],
      document: [],
    };
    items.forEach((item) => map[item.type].push(item));
    return map;
  }, [items]);

  return (
    <div>
      <PageHeader
        title="Alerts"
        description="Expired stock, low inventory, and document renewals that need your attention."
        action={
          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-tc-border bg-tc-surface px-3 py-2 text-sm font-medium text-tc-text transition-colors hover:bg-tc-hover disabled:opacity-50"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            Refresh
          </button>
        }
      />

      {!loading && items.length === 0 && (
        <Card className="flex flex-col items-center gap-3 px-6 py-14 text-center">
          <CheckCircle2 className="h-10 w-10 text-tc-green" />
          <p className="text-lg font-medium text-tc-text">All clear</p>
          <p className="max-w-sm text-sm text-tc-muted">
            No expired products, low-stock items, or document renewals right now.
          </p>
        </Card>
      )}

      {(loading || items.length > 0) && (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            {ALERT_SECTIONS.map(({ type, label }) => (
              <Card key={type} className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-tc-accent-soft p-2">
                    <AlertIcon type={type} />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-tc-muted">
                      {label}
                    </p>
                    <p className="text-2xl font-semibold text-tc-text">
                      {loading ? "—" : grouped[type].length}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {ALERT_SECTIONS.map(({ type, label, description }) => {
            const sectionItems = grouped[type];
            const link = sectionLinks[type];
            return (
              <section key={type}>
                <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-tc-muted">
                      {label}
                    </h2>
                    <p className="mt-0.5 text-xs text-tc-placeholder">{description}</p>
                  </div>
                  {sectionItems.length > 0 && (
                    <Link
                      href={link.href}
                      className="text-xs font-medium text-tc-deep hover:text-tc-mint"
                    >
                      {link.label} →
                    </Link>
                  )}
                </div>
                <Card className="overflow-hidden p-0">
                  {loading && (
                    <p className="px-5 py-8 text-center text-sm text-tc-placeholder">
                      Loading alerts…
                    </p>
                  )}
                  {!loading && sectionItems.length === 0 && (
                    <p className="px-5 py-6 text-center text-sm text-tc-muted">
                      No alerts in this category
                    </p>
                  )}
                  {!loading && sectionItems.length > 0 && (
                    <ul className="divide-y divide-tc-border/60">
                      {sectionItems.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start gap-3 px-5 py-4"
                        >
                          <div className="mt-0.5 rounded-full bg-tc-accent-soft p-2">
                            <AlertIcon type={item.type} className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-tc-text">
                              {item.title}
                            </p>
                            <p className="mt-1 text-sm leading-relaxed text-tc-muted">
                              {item.detail}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
