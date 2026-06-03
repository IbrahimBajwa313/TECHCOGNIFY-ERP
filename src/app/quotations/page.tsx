"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/lib/utils";

type Quote = {
  _id: string;
  number: string;
  customerName: string;
  status: string;
  total: number;
  createdAt: string;
};

export default function QuotationsPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);

  useEffect(() => {
    fetch("/api/quotations")
      .then((r) => r.json())
      .then(setQuotes);
  }, []);

  return (
    <div>
      <PageHeader
        title="Quotations"
        description="Create, send, and print quotations on the spot."
        action={
          <Link href="/quotations/new">
            <Button variant="primary">
              <Plus className="h-4 w-4" /> New quotation
            </Button>
          </Link>
        }
      />

      <div className="overflow-hidden rounded-lg border border-tc-border">
        <table className="w-full text-sm">
          <thead className="bg-tc-muted-bg text-xs font-medium uppercase text-tc-muted">
            <tr>
              <th className="px-4 py-3 text-left">Number</th>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {quotes.map((q) => (
              <tr key={q._id} className="border-t border-tc-border">
                <td className="px-4 py-3 font-mono font-medium">{q.number}</td>
                <td className="px-4 py-3">{q.customerName}</td>
                <td className="px-4 py-3 text-tc-muted">
                  {formatDate(q.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-tc-muted-bg px-2 py-0.5 text-xs capitalize">
                    {q.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-medium">
                  {formatCurrency(q.total)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/quotations/${q._id}/print`}
                    className="text-sm text-tc-mint hover:underline"
                  >
                    Print
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
