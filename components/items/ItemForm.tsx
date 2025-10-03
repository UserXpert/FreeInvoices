"use client";

import { useMemo, useState } from "react";

export type ItemFormValues = {
  name: string;
  description?: string;
  unit?: string;
  unitPrice: number;
  taxRate?: number;
};

const empty: ItemFormValues = {
  name: "",
  description: "",
  unit: "hr",
  unitPrice: 0,
  taxRate: 0,
};

export function ItemForm({
  initial = empty,
  submitLabel = "Save item",
  onSubmit,
}: {
  initial?: ItemFormValues;
  submitLabel?: string;
  onSubmit: (values: ItemFormValues) => Promise<void>;
}) {
  const [form, setForm] = useState<ItemFormValues>(initial);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function set<K extends keyof ItemFormValues>(k: K, v: any) {
    setForm(f => ({ ...f, [k]: v }));
  }

  const amountPreview = useMemo(() => {
    const price = Number(form.unitPrice || 0);
    const tax = Number(form.taxRate || 0);
    const total = price + price * (tax / 100);
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "INR" }).format(total || 0);
  }, [form.unitPrice, form.taxRate]);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    try {
      await onSubmit({
        name: form.name.trim(),
        description: form.description?.trim() || "",
        unit: form.unit?.trim() || "",
        unitPrice: Number(form.unitPrice || 0),
        taxRate: Number(form.taxRate || 0),
      });
    } catch (e: any) {
      setErr(e?.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handle} className="grid gap-6 max-w-2xl">
      {/* Item Info */}
      <section className="rounded-xl bg-muted/30 p-4">
        <h2 className="text-sm font-medium mb-3">Item Info</h2>
        <div className="grid gap-3">
          <div className="grid gap-1">
            <label className="text-sm">Item Name <span className="text-red-600">*</span></label>
            <input
              className="border rounded px-3 py-2"
              placeholder="Enter item name here"
              value={form.name}
              onChange={e => set("name", e.target.value)}
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            <div className="grid gap-1">
              <label className="text-sm">Price <span className="text-red-600">*</span></label>
              <input
                className="border rounded px-3 py-2"
                type="number"
                min={0}
                step="0.01"
                value={form.unitPrice}
                onChange={e => set("unitPrice", Number(e.target.value))}
                required
              />
            </div>
            <div className="grid gap-1">
              <label className="text-sm">Unit of Measure <span className="text-muted-foreground">(Optional)</span></label>
              <input
                className="border rounded px-3 py-2"
                placeholder="hr, pc, mo"
                value={form.unit}
                onChange={e => set("unit", e.target.value)}
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            <div className="grid gap-1">
              <label className="text-sm">Tax Rate</label>
              <input
                className="border rounded px-3 py-2"
                type="number"
                min={0}
                max={100}
                step="0.01"
                value={form.taxRate}
                onChange={e => set("taxRate", Number(e.target.value))}
              />
            </div>
            <div className="grid gap-1">
              <label className="text-sm">Amount</label>
              <div className="border rounded px-3 py-2 bg-amber-50">{amountPreview}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="rounded-xl bg-muted/30 p-4">
        <h2 className="text-sm font-medium mb-3">Description</h2>
        <textarea
          className="border rounded px-3 py-2 min-h-[100px]"
          placeholder="Details"
          maxLength={1000}
          value={form.description}
          onChange={e => set("description", e.target.value)}
        />
        <div className="text-xs text-muted-foreground text-right">{form.description?.length || 0}/1000</div>
      </section>

      {err ? <p className="text-sm text-red-600">{err}</p> : null}

      <div className="flex gap-2">
        <button disabled={loading} className="rounded px-4 py-2 bg-primary text-primary-foreground">
          {loading ? "Saving..." : submitLabel}
        </button>
        <button type="reset" onClick={() => setForm(initial)} className="rounded px-4 py-2 border">
          Reset
        </button>
      </div>
    </form>
  );
}
