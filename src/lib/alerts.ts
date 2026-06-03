import { formatDate } from "@/lib/utils";

export type AlertType = "expired" | "low_stock" | "document";

export type AlertItem = {
  id: string;
  type: AlertType;
  title: string;
  detail: string;
};

export type AlertsData = {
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

export function buildAlertItems(data: AlertsData): AlertItem[] {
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
}

export const ALERT_SECTIONS: {
  type: AlertType;
  label: string;
  description: string;
}[] = [
  {
    type: "expired",
    label: "Expired products",
    description: "Items past their expiry date still in stock.",
  },
  {
    type: "low_stock",
    label: "Low stock",
    description: "Products at or below the reorder threshold.",
  },
  {
    type: "document",
    label: "Document renewals",
    description: "Licenses and documents due for renewal soon.",
  },
];
