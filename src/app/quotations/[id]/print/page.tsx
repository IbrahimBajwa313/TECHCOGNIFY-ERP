"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/layout/Logo";
import { formatCurrency, formatDate } from "@/lib/utils";

type Quote = {
  number: string;
  customerName: string;
  createdAt: string;
  validUntil?: string;
  items: Array<{
    productName: string;
    qty: number;
    unitPrice: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
};

export default function PrintQuotationPage() {
  const params = useParams();
  const id = params.id as string;
  const [quote, setQuote] = useState<Quote | null>(null);

  useEffect(() => {
    fetch("/api/quotations")
      .then((r) => r.json())
      .then((list: Array<Quote & { _id: string }>) => {
        const q = list.find((x) => x._id === id);
        if (q) setQuote(q);
      });
  }, [id]);

  if (!quote) {
    return <p className="p-8 text-tc-muted">Loading quotation...</p>;
  }

  return (
    <div>
      <div className="no-print mb-6 flex gap-2">
        <Button variant="primary" onClick={() => window.print()}>
          Print quotation
        </Button>
      </div>

      <article className="mx-auto max-w-2xl overflow-hidden rounded-xl border border-tc-border bg-white p-8 print:border-0 print:shadow-none">
        <div className="tc-gradient-h -mx-8 -mt-8 mb-6 h-2 print:hidden" />
        <header className="border-b border-tc-border pb-6">
          <Logo height={52} />
          <p className="mt-2 text-sm text-tc-muted">Quotation</p>
          <p className="mt-4 font-mono text-lg text-tc-deep">{quote.number}</p>
        </header>

        <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-tc-muted">Bill to</p>
            <p className="font-medium">{quote.customerName}</p>
          </div>
          <div className="text-right">
            <p className="text-tc-muted">Date</p>
            <p>{formatDate(quote.createdAt)}</p>
            {quote.validUntil && (
              <>
                <p className="mt-2 text-tc-muted">Valid until</p>
                <p>{formatDate(quote.validUntil)}</p>
              </>
            )}
          </div>
        </div>

        <table className="mt-8 w-full text-sm">
          <thead>
            <tr className="border-b border-tc-border bg-tc-muted-bg text-left text-tc-muted">
              <th className="py-2 px-1">Item</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Price</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {quote.items?.map((item, i) => (
              <tr key={i} className="border-b border-tc-border/60">
                <td className="py-2">{item.productName}</td>
                <td className="py-2 text-right">{item.qty}</td>
                <td className="py-2 text-right">
                  {formatCurrency(item.unitPrice)}
                </td>
                <td className="py-2 text-right">
                  {formatCurrency(item.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 text-right text-sm">
          <p>Subtotal: {formatCurrency(quote.subtotal)}</p>
          <p>Tax: {formatCurrency(quote.tax)}</p>
          <p className="text-lg font-semibold text-tc-deep">
            Total: {formatCurrency(quote.total)}
          </p>
        </div>

        <p className="mt-8 text-xs text-tc-muted">
          Thank you for your business. Prices subject to availability.
        </p>
      </article>
    </div>
  );
}
