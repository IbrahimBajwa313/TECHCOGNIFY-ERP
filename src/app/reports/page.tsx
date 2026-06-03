"use client";

import { useEffect, useState } from "react";
import { PageHeader, Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

export default function ReportsPage() {
  const [data, setData] = useState({
    inventoryValue: 0,
    lowStock: 0,
    expired: 0,
    quotesTotal: 0,
    businessExpenses: 0,
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/alerts").then((r) => r.json()),
      fetch("/api/quotations").then((r) => r.json()),
      fetch("/api/expenses?type=business").then((r) => r.json()),
    ]).then(([products, alerts, quotes, expenses]) => {
      const inventoryValue = products.reduce(
        (s: number, p: { stock: number; costPrice: number }) =>
          s + p.stock * p.costPrice,
        0
      );
      const quotesTotal = quotes.reduce(
        (s: number, q: { total: number }) => s + (q.total || 0),
        0
      );
      const businessExpenses = expenses.reduce(
        (s: number, e: { amount: number }) => s + e.amount,
        0
      );
      setData({
        inventoryValue,
        lowStock: alerts.lowStock?.length || 0,
        expired: alerts.expired?.length || 0,
        quotesTotal,
        businessExpenses,
      });
    });
  }, []);

  const reports = [
    {
      title: "Inventory value (at cost)",
      value: formatCurrency(data.inventoryValue),
    },
    { title: "Low stock items", value: String(data.lowStock) },
    { title: "Expired products", value: String(data.expired) },
    { title: "Quotation pipeline", value: formatCurrency(data.quotesTotal) },
    { title: "Business expenses", value: formatCurrency(data.businessExpenses) },
  ];

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Retail insights for multi-location operations."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map((r) => (
          <Card key={r.title} className="relative overflow-hidden p-5">
            <div className="absolute inset-x-0 top-0 h-1 bg-tc-green" />
            <p className="text-sm text-tc-muted">{r.title}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-tc-text">
              {r.value}
            </p>
          </Card>
        ))}
      </div>

      <Card className="mt-8 p-5">
        <h3 className="font-medium">Recommended for growing retail</h3>
        <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-tc-muted">
          <li>Barcode scanning integration (hardware add-on)</li>
          <li>Loyalty points linked to customer profiles</li>
          <li>Supplier purchase orders from low-stock alerts</li>
          <li>Daily sales Z-reports per location</li>
          <li>Shift handover notes tied to attendance</li>
        </ul>
      </Card>
    </div>
  );
}
