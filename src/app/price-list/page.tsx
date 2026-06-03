"use client";

import { useEffect, useState, useMemo } from "react";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { formatCurrency } from "@/lib/utils";

type Product = {
  _id: string;
  sku: string;
  name: string;
  category: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  unit: string;
};

export default function PriceListPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then(setProducts);
  }, []);

  const filtered = useMemo(() => {
    const term = q.toLowerCase();
    if (!term) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        p.category?.toLowerCase().includes(term)
    );
  }, [products, q]);

  return (
    <div>
      <PageHeader
        title="Price List"
        description="Instant cost & sell prices for on-the-spot customer confirmation."
      />

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tc-placeholder" />
        <Input
          className="pl-9"
          placeholder="Search SKU, name, or category..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus
        />
      </div>

      <div className="overflow-hidden rounded-lg border border-tc-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-tc-muted-bg text-xs font-medium uppercase tracking-wide text-tc-muted">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3 text-right">Cost</th>
              <th className="px-4 py-3 text-right">Sell</th>
              <th className="px-4 py-3 text-right">Margin</th>
              <th className="px-4 py-3 text-right">Stock</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const margin =
                p.sellPrice > 0
                  ? (((p.sellPrice - p.costPrice) / p.sellPrice) * 100).toFixed(
                      0
                    )
                  : "0";
              return (
                <tr
                  key={p._id}
                  className="border-t border-tc-border hover:bg-tc-hover/60"
                >
                  <td className="px-4 py-3 font-mono text-xs text-tc-muted">
                    {p.sku}
                  </td>
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-tc-muted">{p.category}</td>
                  <td className="px-4 py-3 text-right font-semibold text-tc-mint">
                    {formatCurrency(p.costPrice)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {formatCurrency(p.sellPrice)}
                  </td>
                  <td className="px-4 py-3 text-right text-tc-green">
                    {margin}%
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.stock} {p.unit}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="p-8 text-center text-sm text-tc-muted">No products found.</p>
        )}
      </div>
    </div>
  );
}
