"use client";

import { useEffect, useState } from "react";
import { BottomSheet } from "@/components/common/BottomSheet";

type QuickAddClientProps = {
  open: boolean;
  onClose: () => void;
  onCreated: (client: {
    id: string;
    name: string;
    email?: string | null;
    phone?: string | null;
    taxId?: string | null;
    currency?: string | null;
  }) => void;
  defaultCurrency?: string; // optional, falls back to INR
};

export default function QuickAddClient({
  open,
  onClose,
  onCreated,
  defaultCurrency = "INR",
}: QuickAddClientProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [taxId, setTaxId] = useState("");
  const [currency, setCurrency] = useState(defaultCurrency);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // reset form each time it opens
  useEffect(() => {
    if (open) {
      setName("");
      setEmail("");
      setPhone("");
      setTaxId("");
      setCurrency(defaultCurrency);
      setErr(null);
      setSaving(false);
    }
  }, [open, defaultCurrency]);

  async function save() {
    if (!name.trim()) {
      setErr("Client name is required");
      return;
    }
    if (!taxId.trim()) {
      setErr("Tax ID is required");
      return;
    }

    setSaving(true);
    setErr(null);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim() || undefined,
          phone: phone.trim() || undefined,
          taxId: taxId.trim(),
          currency,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Failed to add client");
      }
      const { data } = await res.json();
      onCreated(data);
      onClose();
    } catch (e: any) {
      setErr(e.message || "Failed to add client");
    } finally {
      setSaving(false);
    }
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Add client">
      <div className="space-y-3">
        <Field label="Name *">
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-2 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Client name"
            autoFocus
          />
        </Field>

        <Field label="Email">
          <input
            type="email"
            className="w-full border rounded-lg px-3 py-2 text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="client@email.com"
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Phone">
            <input
              type="tel"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91-98765 43210"
            />
          </Field>

          <Field label="Tax ID *">
            <input
              type="text"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
              placeholder="GSTIN, VAT, PAN, TIN"
            />
          </Field>
        </div>

        <Field label="Currency">
          <select
            className="w-full border rounded-lg px-3 py-2 text-sm"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </Field>

        {err ? <p className="text-sm text-red-600">{err}</p> : null}
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className="px-3 py-2 text-sm border rounded-lg" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg disabled:opacity-60"
          onClick={save}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </BottomSheet>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      {children}
    </div>
  );
}
