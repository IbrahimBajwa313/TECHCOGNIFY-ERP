"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Printer } from "lucide-react";
import { PageHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { formatCurrency } from "@/lib/utils";

type Product = { _id: string; name: string; sellPrice: number };
type Customer = { _id: string; name: string };
type Line = { productName: string; qty: number; unitPrice: number; total: number };

export default function NewQuotationPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [lines, setLines] = useState<Line[]>([
    { productName: "", qty: 1, unitPrice: 0, total: 0 },
  ]);
  const [createdId, setCreatedId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/customers").then((r) => r.json()),
    ]).then(([p, c]) => {
      setProducts(p);
      setCustomers(c);
    });
  }, []);

  function updateLine(idx: number, patch: Partial<Line>) {
    setLines((prev) => {
      const next = [...prev];
      const line = { ...next[idx], ...patch };
      line.total = line.qty * line.unitPrice;
      next[idx] = line;
      return next;
    });
  }

  function addProduct(idx: number, productId: string) {
    const p = products.find((x) => x._id === productId);
    if (p) updateLine(idx, { productName: p.name, unitPrice: p.sellPrice, qty: 1 });
  }

  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  async function save(andPrint?: boolean) {
    const res = await fetch("/api/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId,
        customerName,
        items: lines.filter((l) => l.productName),
        status: "sent",
        validUntil: new Date(Date.now() + 14 * 86400000).toISOString(),
      }),
    });
    const doc = await res.json();
    setCreatedId(doc._id);
    if (andPrint) router.push(`/quotations/${doc._id}/print`);
    else router.push("/quotations");
  }

  return (
    <div>
      <PageHeader
        title="New quotation"
        description="Build a quote and print for your customer immediately."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-tc-muted">
            Customer
          </label>
          <Select
            value={customerId}
            onChange={(e) => {
              const id = e.target.value;
              setCustomerId(id);
              const c = customers.find((x) => x._id === id);
              setCustomerName(c?.name || "");
            }}
          >
            <option value="">Select or type below</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-tc-muted">
            Customer name (on quote)
          </label>
          <Input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Customer name"
          />
        </div>
      </div>

      <div className="space-y-3">
        {lines.map((line, idx) => (
          <div
            key={idx}
            className="flex flex-wrap items-end gap-2 rounded-lg border border-tc-border p-3"
          >
            <div className="min-w-[200px] flex-1">
              <label className="text-xs text-tc-muted">Product</label>
              <Select
                value=""
                onChange={(e) => addProduct(idx, e.target.value)}
              >
                <option value="">Choose product...</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </Select>
              <Input
                className="mt-1"
                value={line.productName}
                onChange={(e) =>
                  updateLine(idx, { productName: e.target.value })
                }
                placeholder="Or enter custom line"
              />
            </div>
            <div className="w-20">
              <label className="text-xs text-tc-muted">Qty</label>
              <Input
                type="number"
                min={1}
                value={line.qty}
                onChange={(e) =>
                  updateLine(idx, { qty: Number(e.target.value) })
                }
              />
            </div>
            <div className="w-28">
              <label className="text-xs text-tc-muted">Unit price</label>
              <Input
                type="number"
                step="0.01"
                value={line.unitPrice}
                onChange={(e) =>
                  updateLine(idx, { unitPrice: Number(e.target.value) })
                }
              />
            </div>
            <div className="w-24 pb-2 text-right font-medium">
              {formatCurrency(line.total)}
            </div>
            {lines.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setLines(lines.filter((_, i) => i !== idx))}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          onClick={() =>
            setLines([
              ...lines,
              { productName: "", qty: 1, unitPrice: 0, total: 0 },
            ])
          }
        >
          <Plus className="h-4 w-4" /> Add line
        </Button>
      </div>

      <div className="mt-8 flex items-end justify-between border-t border-tc-border pt-6">
        <div className="text-sm text-tc-muted">
          <p>Subtotal: {formatCurrency(subtotal)}</p>
          <p>Tax (8%): {formatCurrency(tax)}</p>
          <p className="text-lg font-semibold text-tc-text">
            Total: {formatCurrency(total)}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => save(false)}>
            Save
          </Button>
          <Button variant="primary" onClick={() => save(true)}>
            <Printer className="h-4 w-4" /> Save & Print
          </Button>
        </div>
      </div>
    </div>
  );
}
