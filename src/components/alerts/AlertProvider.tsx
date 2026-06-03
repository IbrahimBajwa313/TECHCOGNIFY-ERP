"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { X, AlertTriangle, Package, FileWarning } from "lucide-react";
import { formatDate } from "@/lib/utils";

type AlertItem = {
  id: string;
  type: "expired" | "low_stock" | "document";
  title: string;
  detail: string;
};

type AlertsData = {
  expired: Array<{
    _id: string;
    name: string;
    sku: string;
    stock: number;
    expiryDate: string;
  }>;
  lowStock: Array<{
    _id: string;
    name: string;
    sku: string;
    stock: number;
    minStock: number;
  }>;
  docRenewals: Array<{
    _id: string;
    name: string;
    type: string;
    expiryDate: string;
  }>;
};

const AlertContext = createContext<{
  dismiss: (id: string) => void;
  refresh: () => void;
}>({ dismiss: () => {}, refresh: () => {} });

export function useAlerts() {
  return useContext(AlertContext);
}

export function AlertProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<AlertItem[]>([]);
  const [shown, setShown] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState<AlertItem | null>(null);

  const buildQueue = useCallback((data: AlertsData) => {
    const items: AlertItem[] = [];
    data.expired?.forEach((p) => {
      items.push({
        id: `exp-${p._id}`,
        type: "expired",
        title: "Expired product",
        detail: `${p.name} (${p.sku}) — expired ${formatDate(p.expiryDate)}. Stock: ${p.stock} units.`,
      });
    });
    data.lowStock?.forEach((p) => {
      items.push({
        id: `low-${p._id}`,
        type: "low_stock",
        title: "Low stock alert",
        detail: `${p.name} (${p.sku}) — only ${p.stock} left (reorder at ${p.minStock}).`,
      });
    });
    data.docRenewals?.forEach((d) => {
      items.push({
        id: `doc-${d._id}`,
        type: "document",
        title: "Document renewal due",
        detail: `${d.name} (${d.type}) expires ${formatDate(d.expiryDate)}.`,
      });
    });
    return items;
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/alerts");
      const data: AlertsData = await res.json();
      const items = buildQueue(data);
      setQueue(items);
    } catch {
      /* ignore */
    }
  }, [buildQueue]);

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 60000);
    return () => clearInterval(t);
  }, [refresh]);

  useEffect(() => {
    if (current) return;
    const next = queue.find((a) => !shown.has(a.id));
    if (next) {
      setCurrent(next);
      setShown((s) => new Set(s).add(next.id));
    }
  }, [queue, shown, current]);

  const dismiss = useCallback((id: string) => {
    if (current?.id === id) setCurrent(null);
  }, [current]);

  const icon =
    current?.type === "expired" ? (
      <AlertTriangle className="h-5 w-5 text-tc-danger" />
    ) : current?.type === "low_stock" ? (
      <Package className="h-5 w-5 text-tc-warning" />
    ) : (
      <FileWarning className="h-5 w-5 text-tc-mint" />
    );

  return (
    <AlertContext.Provider value={{ dismiss, refresh }}>
      {children}
      {current && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-tc-black/50 p-4 backdrop-blur-sm">
          <div
            role="alertdialog"
            className="w-full max-w-md animate-in rounded-xl border border-tc-border bg-tc-surface p-5 tc-glow"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-full bg-tc-accent-soft p-2.5">
                {icon}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-tc-text">{current.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-tc-muted">
                  {current.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(current.id)}
                className="rounded-lg p-1 text-tc-muted hover:bg-tc-hover"
                aria-label="Dismiss"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => dismiss(current.id)}
                className="rounded-lg tc-gradient px-4 py-2 text-sm font-medium text-white shadow-md shadow-tc-deep/20 hover:brightness-110"
              >
                Acknowledge
              </button>
            </div>
            {queue.length > 1 && (
              <p className="mt-3 text-center text-xs text-tc-placeholder">
                {queue.filter((a) => !shown.has(a.id) || a.id === current.id).length}{" "}
                more alert(s) in queue
              </p>
            )}
          </div>
        </div>
      )}
    </AlertContext.Provider>
  );
}
