"use client";

import { useEffect, useState } from "react";
import { Plus, Phone, Mail, MessageSquare } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { formatDate } from "@/lib/utils";

type Customer = {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  notes?: string;
  interactions?: Array<{
    date: string;
    type: string;
    summary: string;
  }>;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selected, setSelected] = useState<Customer | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [interaction, setInteraction] = useState({ type: "note", summary: "" });
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    notes: "",
  });

  const load = () =>
    fetch("/api/customers")
      .then((r) => r.json())
      .then((data: Customer[]) => {
        setCustomers(data);
        if (selected) {
          const u = data.find((c) => c._id === selected._id);
          if (u) setSelected(u);
        }
      });

  useEffect(() => {
    load();
  }, []);

  async function createCustomer(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowNew(false);
    setForm({ name: "", email: "", phone: "", company: "", notes: "" });
    load();
  }

  async function addInteraction(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    await fetch(`/api/customers/${selected._id}/interactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(interaction),
    });
    setInteraction({ type: "note", summary: "" });
    load();
  }

  return (
    <div>
      <PageHeader
        title="Customers"
        description="Contact details, notes, and interaction history per visit."
        action={
          <Button variant="primary" onClick={() => setShowNew(true)}>
            <Plus className="h-4 w-4" /> Add customer
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-1">
          {customers.map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => setSelected(c)}
              className={`w-full rounded-lg border px-4 py-3 text-left transition-colors ${
                selected?._id === c._id
                  ? "border-tc-mint bg-tc-accent-soft"
                  : "border-tc-border hover:bg-tc-hover/60"
              }`}
            >
              <p className="font-medium">{c.name}</p>
              {c.company && (
                <p className="text-xs text-tc-muted">{c.company}</p>
              )}
            </button>
          ))}
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <Card className="p-5">
              <h2 className="text-xl font-semibold">{selected.name}</h2>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-tc-muted">
                {selected.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" /> {selected.phone}
                  </span>
                )}
                {selected.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="h-3.5 w-3.5" /> {selected.email}
                  </span>
                )}
              </div>
              {selected.notes && (
                <div className="mt-4 rounded-md bg-tc-muted-bg p-3 text-sm">
                  <p className="text-xs font-medium uppercase text-tc-muted">
                    Notes
                  </p>
                  <p className="mt-1">{selected.notes}</p>
                </div>
              )}

              <form onSubmit={addInteraction} className="mt-6 border-t border-tc-border pt-4">
                <p className="mb-2 flex items-center gap-1 text-sm font-medium">
                  <MessageSquare className="h-4 w-4" /> Log interaction
                </p>
                <div className="flex gap-2">
                  <Select
                    value={interaction.type}
                    onChange={(e) =>
                      setInteraction({ ...interaction, type: e.target.value })
                    }
                    className="w-32"
                  >
                    <option value="note">Note</option>
                    <option value="call">Call</option>
                    <option value="visit">Visit</option>
                    <option value="email">Email</option>
                  </Select>
                  <Input
                    className="flex-1"
                    placeholder="What happened in this interaction?"
                    value={interaction.summary}
                    onChange={(e) =>
                      setInteraction({ ...interaction, summary: e.target.value })
                    }
                    required
                  />
                  <Button type="submit" variant="primary">
                    Save
                  </Button>
                </div>
              </form>

              <div className="mt-6">
                <h3 className="text-sm font-medium text-tc-muted">
                  Interaction history
                </h3>
                <ul className="mt-2 space-y-2">
                  {(selected.interactions || []).map((i, idx) => (
                    <li
                      key={idx}
                      className="rounded-md border border-tc-border px-3 py-2 text-sm"
                    >
                      <span className="text-xs uppercase text-tc-placeholder">
                        {i.type} · {formatDate(i.date)}
                      </span>
                      <p className="mt-0.5">{i.summary}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          ) : (
            <Card className="flex h-48 items-center justify-center p-8 text-tc-muted">
              Select a customer to view details
            </Card>
          )}
        </div>
      </div>

      {showNew && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/25 p-4">
          <Card className="w-full max-w-md p-6">
            <h3 className="font-semibold">New customer</h3>
            <form onSubmit={createCustomer} className="mt-4 space-y-3">
              <Input
                placeholder="Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Input
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <Input
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Input
                placeholder="Company"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
              <Textarea
                placeholder="Notes"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" onClick={() => setShowNew(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Create
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
