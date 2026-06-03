"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { formatCurrency, formatDate } from "@/lib/utils";

type Expense = {
  _id: string;
  type: "business" | "personal";
  category: string;
  amount: number;
  description: string;
  date: string;
};

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filter, setFilter] = useState<"all" | "business" | "personal">("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    type: "business" as "business" | "personal",
    category: "",
    amount: "",
    description: "",
  });

  const load = () =>
    fetch("/api/expenses")
      .then((r) => r.json())
      .then(setExpenses);

  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        amount: parseFloat(form.amount),
      }),
    });
    setShowForm(false);
    setForm({ type: "business", category: "", amount: "", description: "" });
    load();
  }

  const filtered =
    filter === "all" ? expenses : expenses.filter((e) => e.type === filter);

  const totals = {
    business: expenses
      .filter((e) => e.type === "business")
      .reduce((s, e) => s + e.amount, 0),
    personal: expenses
      .filter((e) => e.type === "personal")
      .reduce((s, e) => s + e.amount, 0),
  };

  return (
    <div>
      <PageHeader
        title="Expenses"
        description="Record personal and business expenses in one place."
        action={
          <Button variant="primary" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" /> Add expense
          </Button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-4">
        <div className="rounded-lg border border-tc-border px-4 py-3">
          <p className="text-xs text-tc-muted">Business</p>
          <p className="text-lg font-semibold">{formatCurrency(totals.business)}</p>
        </div>
        <div className="rounded-lg border border-tc-border px-4 py-3">
          <p className="text-xs text-tc-muted">Personal</p>
          <p className="text-lg font-semibold">{formatCurrency(totals.personal)}</p>
        </div>
        <div className="flex gap-1 rounded-lg bg-tc-muted-bg p-1">
          {(["all", "business", "personal"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1 text-sm capitalize ${
                filter === f ? "bg-white shadow-sm" : "text-tc-muted"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map((e) => (
          <div
            key={e._id}
            className="flex items-center justify-between rounded-lg border border-tc-border px-4 py-3"
          >
            <div>
              <p className="font-medium">{e.description}</p>
              <p className="text-xs text-tc-muted">
                {e.category} · {formatDate(e.date)} ·{" "}
                <span
                  className={
                    e.type === "personal" ? "text-tc-warning" : "text-tc-green"
                  }
                >
                  {e.type}
                </span>
              </p>
            </div>
            <p className="font-semibold">{formatCurrency(e.amount)}</p>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/25 p-4">
          <div className="w-full max-w-md rounded-lg border border-tc-border bg-white p-6">
            <h3 className="font-semibold">New expense</h3>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <Select
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value as "business" | "personal",
                  })
                }
              >
                <option value="business">Business</option>
                <option value="personal">Personal</option>
              </Select>
              <Input
                placeholder="Category"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                required
              />
              <Input
                type="number"
                step="0.01"
                placeholder="Amount"
                value={form.amount}
                onChange={(e) =>
                  setForm({ ...form, amount: e.target.value })
                }
                required
              />
              <Textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
              <div className="flex justify-end gap-2">
                <Button type="button" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
