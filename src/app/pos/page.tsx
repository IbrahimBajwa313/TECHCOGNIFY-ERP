"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";

type Product = {
  _id: string;
  name: string;
  sellPrice: number;
  sku: string;
};

type CartItem = Product & { qty: number };

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastSale, setLastSale] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then(setProducts);
  }, []);

  function addToCart(p: Product) {
    setCart((prev) => {
      const existing = prev.find((x) => x._id === p._id);
      if (existing) {
        return prev.map((x) =>
          x._id === p._id ? { ...x, qty: x.qty + 1 } : x
        );
      }
      return [...prev, { ...p, qty: 1 }];
    });
  }

  const total = cart.reduce((s, i) => s + i.sellPrice * i.qty, 0);

  function completeSale() {
    setLastSale(total);
    setCart([]);
  }

  return (
    <div>
      <PageHeader
        title="Quick POS"
        description="Fast counter checkout — bonus retail feature for your demo."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-2 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-3">
          {products.slice(0, 9).map((p) => (
            <button
              key={p._id}
              type="button"
              onClick={() => addToCart(p)}
              className="rounded-lg border border-tc-border p-3 text-left hover:bg-tc-hover/60"
            >
              <p className="text-sm font-medium line-clamp-2">{p.name}</p>
              <p className="mt-1 text-tc-mint">{formatCurrency(p.sellPrice)}</p>
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-tc-border bg-tc-surface tc-glow">
          <div className="tc-gradient-h h-1" />
          <div className="p-4">
          <div className="flex items-center gap-2 font-medium">
            <ShoppingCart className="h-4 w-4" /> Cart
          </div>
          <ul className="mt-3 space-y-2">
            {cart.map((item) => (
              <li
                key={item._id}
                className="flex justify-between text-sm bg-white rounded px-2 py-1"
              >
                <span>
                  {item.name} × {item.qty}
                </span>
                <span>{formatCurrency(item.sellPrice * item.qty)}</span>
              </li>
            ))}
            {cart.length === 0 && (
              <p className="text-sm text-tc-muted">Tap products to add</p>
            )}
          </ul>
          <p className="mt-4 text-xl font-semibold">{formatCurrency(total)}</p>
          <div className="mt-4 flex gap-2">
            <Button
              variant="primary"
              className="flex-1"
              disabled={!cart.length}
              onClick={completeSale}
            >
              Complete sale
            </Button>
            <Button variant="ghost" onClick={() => setCart([])}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          {lastSale !== null && (
            <p className="mt-3 text-sm text-tc-green">
              Sale recorded: {formatCurrency(lastSale)}
            </p>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
