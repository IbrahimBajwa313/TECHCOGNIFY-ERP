"use client";

import { useEffect, useState } from "react";
import { Fingerprint, LogIn, LogOut } from "lucide-react";
import { PageHeader, Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type Employee = { _id: string; name: string; role: string };
type Record = {
  _id: string;
  employeeName: string;
  punchIn?: string;
  punchOut?: string;
  method: string;
};

export default function AttendancePage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [records, setRecords] = useState<Record[]>([]);
  const [selected, setSelected] = useState("");
  const [scanning, setScanning] = useState(false);
  const [message, setMessage] = useState("");

  const load = () => {
    fetch("/api/attendance")
      .then((r) => r.json())
      .then(setRecords);
  };

  useEffect(() => {
    fetch("/api/employees")
      .then((r) => r.json())
      .then(setEmployees);
    load();
  }, []);

  async function simulateBiometric(action: "in" | "out") {
    if (!selected) {
      setMessage("Select an employee first.");
      return;
    }
    const emp = employees.find((e) => e._id === selected);
    if (!emp) return;

    setScanning(true);
    setMessage("Scanning biometric...");

    await new Promise((r) => setTimeout(r, 1200));

    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeeId: emp._id,
        employeeName: emp.name,
        action,
      }),
    });

    setScanning(false);
    if (res.ok) {
      setMessage(
        action === "in"
          ? `${emp.name} punched IN successfully.`
          : `${emp.name} punched OUT successfully.`
      );
      load();
    } else {
      const err = await res.json();
      setMessage(err.error || "Punch failed.");
    }
  }

  async function webAuthnPunch(action: "in" | "out") {
    if (!selected) {
      setMessage("Select an employee first.");
      return;
    }
    const emp = employees.find((e) => e._id === selected);
    if (!emp) return;

    if (
      typeof window !== "undefined" &&
      window.PublicKeyCredential
    ) {
      try {
        setScanning(true);
        setMessage("Use device biometric (Touch ID / Windows Hello)...");

        const challenge = new Uint8Array(32);
        crypto.getRandomValues(challenge);

        await navigator.credentials.get({
          publicKey: {
            challenge,
            timeout: 60000,
            userVerification: "required",
            rpId: window.location.hostname || "localhost",
            allowCredentials: [],
          },
        });
      } catch {
        /* fall through to simulated scanner */
      }
      await simulateBiometric(action);
      setScanning(false);
    } else {
      await simulateBiometric(action);
    }
  }

  return (
    <div>
      <PageHeader
        title="Biometric attendance"
        description="Sales team punch in/out with fingerprint simulation or device biometrics (WebAuthn)."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex flex-col items-center text-center">
            <div
              className={`flex h-24 w-24 items-center justify-center rounded-full border-2 ${
                scanning
                  ? "border-tc-mint bg-tc-accent-soft animate-pulse"
                  : "border-tc-border bg-tc-muted-bg"
              }`}
            >
              <Fingerprint className="h-12 w-12 text-tc-text" />
            </div>
            <p className="mt-4 text-sm text-tc-muted">
              Place finger on scanner or use device biometric
            </p>

            <label className="mt-6 w-full text-left text-xs font-medium text-tc-muted">
              Employee
            </label>
            <select
              className="mt-1 w-full rounded-md border border-tc-border px-3 py-2 text-sm"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="">Select team member</option>
              {employees.map((e) => (
                <option key={e._id} value={e._id}>
                  {e.name} — {e.role}
                </option>
              ))}
            </select>

            <div className="mt-6 flex w-full gap-3">
              <Button
                variant="primary"
                className="flex-1"
                disabled={scanning}
                onClick={() => webAuthnPunch("in")}
              >
                <LogIn className="h-4 w-4" /> Punch In
              </Button>
              <Button
                variant="secondary"
                className="flex-1"
                disabled={scanning}
                onClick={() => webAuthnPunch("out")}
              >
                <LogOut className="h-4 w-4" /> Punch Out
              </Button>
            </div>

            {message && (
              <p className="mt-4 text-sm text-tc-text">{message}</p>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-medium">Today&apos;s log</h3>
          <ul className="mt-4 space-y-2">
            {records.length === 0 && (
              <p className="text-sm text-tc-muted">No punches yet today.</p>
            )}
            {records.map((r) => (
              <li
                key={r._id}
                className="rounded-md border border-tc-border px-3 py-2 text-sm"
              >
                <p className="font-medium">{r.employeeName}</p>
                <p className="text-xs text-tc-muted">
                  In: {r.punchIn ? new Date(r.punchIn).toLocaleTimeString() : "—"}
                  {" · "}
                  Out:{" "}
                  {r.punchOut
                    ? new Date(r.punchOut).toLocaleTimeString()
                    : "Active"}
                  {" · "}
                  {r.method}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
