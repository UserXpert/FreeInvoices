"use client";

import { useEffect, useState } from "react";
import { BottomSheet } from "@/components/common/BottomSheet";

type QuickAddItemProps = {
  open: boolean;
  onClose: () => void;
  onCreated: (item: {
    id: string;
    name: string;
    description?: string | null;
    unitPrice: number;
    taxRate?: number;
    unit?: string | null;
  }) => void;
};

export default function QuickAddItem({ open, onClose, onCreated }: QuickAddItemProps) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [unitPrice, setUnitPrice] = useState(0);
  const [unit, setUnit] = useState("");
  const [taxRate, setTaxRate] = useState(0);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setName("");
      setDesc("");
      setUnitPrice(0);
      setUnit("");
      setTaxRate(0);
      setErr(null);
      setSaving(false);
    }
  }, [open]);

  async function save() {
    if (!name.trim()) {
      setErr("Item name is required");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          description: desc.trim() || undefined,
          unitPrice: Number(unitPrice),
          taxRate: Number(taxRate),
          unit: unit.trim() || undefined,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Failed to add item");
      }
      const { data } = await res.json();
      onCreated(data);
      onClose();
    } catch (e: any) {
      setErr(e.message || "Failed to add item");
    } finally {
      setSaving(false);
    }
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Add Item">
      <div className="space-y-3">
        <Field label="Name *">
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-2 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Item name"
            autoFocus
          />
        </Field>

        <Field label="Description">
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-2 text-sm"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Optional description"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Unit Price">
            <input
              type="number"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={unitPrice}
              onChange={(e) => setUnitPrice(Number(e.target.value))}
              placeholder="0"
            />
          </Field>

          <Field label="Tax %">
            <input
              type="number"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
              placeholder="0"
            />
          </Field>
        </div>

        <Field label="Unit (e.g. Hours, Pieces)">
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-2 text-sm"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="Optional"
          />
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
