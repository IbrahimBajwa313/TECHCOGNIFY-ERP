"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/Card";
import { formatDate, formatCurrency } from "@/lib/utils";

type Product = {
  _id: string;
  sku: string;
  name: string;
  stock: number;
  minStock: number;
  costPrice: number;
  sellPrice: number;
  expiryDate?: string;
  locationId: string;
};

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [locations, setLocations] = useState<Array<{ _id: string; name: string }>>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/locations").then((r) => r.json()),
    ]).then(([p, l]) => {
      setProducts(p);
      setLocations(l);
    });
  }, []);

  const locName = (id: string) =>
    locations.find((l) => l._id === id)?.name || id;

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Stock levels, expiry dates, and reorder thresholds across outlets."
      />

      <div className="overflow-hidden rounded-xl border border-tc-border bg-tc-surface tc-glow">
        <table className="w-full text-sm">
          <thead className="bg-tc-muted-bg text-xs font-medium uppercase tracking-wide text-tc-muted">
            <tr>
              <th className="px-4 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Location</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3 text-right">Min</th>
              <th className="px-4 py-3 text-left">Expiry</th>
              <th className="px-4 py-3 text-right">Value</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const expired =
                p.expiryDate && new Date(p.expiryDate) < new Date();
              const low = p.stock <= p.minStock;
              return (
                <tr key={p._id} className="border-t border-tc-border">
                  <td className="px-4 py-3">
                    <p className="font-medium">{p.name}</p>
                    <p className="font-mono text-xs text-tc-muted">{p.sku}</p>
                  </td>
                  <td className="px-4 py-3 text-tc-muted">
                    {locName(p.locationId)}
                  </td>
                  <td className="px-4 py-3 text-right">{p.stock}</td>
                  <td className="px-4 py-3 text-right text-tc-muted">
                    {p.minStock}
                  </td>
                  <td className="px-4 py-3">
                    {p.expiryDate ? formatDate(p.expiryDate) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {formatCurrency(p.stock * p.costPrice)}
                  </td>
                  <td className="px-4 py-3">
                    {expired && (
                      <span className="rounded bg-tc-danger-soft px-2 py-0.5 text-xs text-tc-danger">
                        Expired
                      </span>
                    )}
                    {!expired && low && (
                      <span className="rounded bg-tc-warning-soft px-2 py-0.5 text-xs text-tc-warning">
                        Low stock
                      </span>
                    )}
                    {!expired && !low && (
                      <span className="rounded-full bg-tc-success-soft px-2.5 py-0.5 text-xs font-medium text-tc-green">
                        OK
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
