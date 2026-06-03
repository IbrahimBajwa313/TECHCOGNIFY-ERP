"use client";

import { useEffect, useState } from "react";
import { FileWarning, Plus } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { formatDate, daysUntil } from "@/lib/utils";

type Doc = {
  _id: string;
  name: string;
  type: string;
  expiryDate: string;
  renewalReminderDays: number;
};

export default function DocumentsPage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "license",
    expiryDate: "",
    renewalReminderDays: 30,
  });

  const load = () =>
    fetch("/api/documents")
      .then((r) => r.json())
      .then(setDocs);

  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setShowForm(false);
    load();
  }

  return (
    <div>
      <PageHeader
        title="Company documents"
        description="Track licenses and certificates — renewal pop-ups appear before expiry."
        action={
          <Button variant="primary" onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" /> Add document
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {docs.map((d) => {
          const days = daysUntil(d.expiryDate);
          const urgent = days <= d.renewalReminderDays;
          return (
            <Card key={d._id} className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">{d.name}</p>
                  <p className="text-xs capitalize text-tc-muted">{d.type}</p>
                </div>
                {urgent && (
                  <FileWarning className="h-5 w-5 text-tc-warning" />
                )}
              </div>
              <p className="mt-3 text-sm text-tc-muted">
                Expires: {formatDate(d.expiryDate)}
              </p>
              <p
                className={`mt-1 text-sm font-medium ${
                  days < 0
                    ? "text-tc-danger"
                    : urgent
                      ? "text-tc-warning"
                      : "text-tc-green"
                }`}
              >
                {days < 0
                  ? "Expired"
                  : `${days} day(s) remaining`}
              </p>
              <p className="mt-1 text-xs text-tc-placeholder">
                Reminder {d.renewalReminderDays} days before
              </p>
            </Card>
          );
        })}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/25 p-4">
          <Card className="w-full max-w-md p-6">
            <h3 className="font-semibold">Add document</h3>
            <form onSubmit={submit} className="mt-4 space-y-3">
              <Input
                placeholder="Document name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="license">License</option>
                <option value="certificate">Certificate</option>
                <option value="insurance">Insurance</option>
                <option value="other">Other</option>
              </Select>
              <Input
                type="date"
                value={form.expiryDate}
                onChange={(e) =>
                  setForm({ ...form, expiryDate: e.target.value })
                }
                required
              />
              <Input
                type="number"
                placeholder="Reminder days before"
                value={form.renewalReminderDays}
                onChange={(e) =>
                  setForm({
                    ...form,
                    renewalReminderDays: Number(e.target.value),
                  })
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
          </Card>
        </div>
      )}
    </div>
  );
}
