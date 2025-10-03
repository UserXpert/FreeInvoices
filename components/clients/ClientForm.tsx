// components/clients/ClientForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type ClientInput = {
  id?: string;                 // present only in edit mode
  name: string;
  email?: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  shippingAddressLine1?: string;
  shippingAddressLine2?: string;
  taxId?: string;
  taxNumber?: string;
  licenseNumber?: string;
  currency: string;            // e.g. "INR"
  notes?: string;
};

export function ClientForm({ initialData }: { initialData?: ClientInput }) {
  const router = useRouter();
  const isEdit = Boolean(initialData?.id);

  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ClientInput>({
    id: initialData?.id,
    name: initialData?.name || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    addressLine1: initialData?.addressLine1 || "",
    addressLine2: initialData?.addressLine2 || "",
    shippingAddressLine1: initialData?.shippingAddressLine1 || "",
    shippingAddressLine2: initialData?.shippingAddressLine2 || "",
    taxId: initialData?.taxId || "",
    taxNumber: initialData?.taxNumber || "",
    licenseNumber: initialData?.licenseNumber || "",
    currency: initialData?.currency || "INR",
    notes: initialData?.notes || "",
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = isEdit ? `/api/clients/${form.id}` : "/api/clients";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          addressLine1: form.addressLine1,
          addressLine2: form.addressLine2,
          shippingAddressLine1: form.shippingAddressLine1,
          shippingAddressLine2: form.shippingAddressLine2,
          taxId: form.taxId,
          taxNumber: form.taxNumber,
          licenseNumber: form.licenseNumber,
          currency: form.currency,
          notes: form.notes,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error || "Failed to save client");

      // Go back to clients list
      router.push("/app/clients");
      router.refresh();
    } catch (err: any) {
      alert(err?.message || "Failed to save client");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 max-w-3xl">
      <div className="grid gap-1">
        <label className="text-sm font-medium">Name *</label>
        <input
          required
          className="border rounded px-3 py-2"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Client name"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1">
          <label className="text-sm font-medium">Email</label>
          <input
            type="email"
            className="border rounded px-3 py-2"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="client@email.com"
          />
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-medium">Phone</label>
          <input
            className="border rounded px-3 py-2"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+91-98765 43210"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1">
          <label className="text-sm font-medium">Address line 1</label>
          <input
            className="border rounded px-3 py-2"
            value={form.addressLine1}
            onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
            placeholder="Street / Area"
          />
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-medium">Address line 2</label>
          <input
            className="border rounded px-3 py-2"
            value={form.addressLine2}
            onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
            placeholder="Suite / Floor"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1">
          <label className="text-sm font-medium">Shipping line 1</label>
          <input
            className="border rounded px-3 py-2"
            value={form.shippingAddressLine1}
            onChange={(e) => setForm({ ...form, shippingAddressLine1: e.target.value })}
            placeholder="Warehouse / Dock"
          />
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-medium">Shipping line 2</label>
          <input
            className="border rounded px-3 py-2"
            value={form.shippingAddressLine2}
            onChange={(e) => setForm({ ...form, shippingAddressLine2: e.target.value })}
            placeholder="Bay / Unit"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="grid gap-1">
          <label className="text-sm font-medium">Tax ID</label>
          <input
            className="border rounded px-3 py-2"
            value={form.taxId}
            onChange={(e) => setForm({ ...form, taxId: e.target.value })}
            placeholder="GSTIN / VAT"
          />
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-medium">Tax number</label>
          <input
            className="border rounded px-3 py-2"
            value={form.taxNumber}
            onChange={(e) => setForm({ ...form, taxNumber: e.target.value })}
            placeholder="PAN / TIN"
          />
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-medium">License number</label>
          <input
            className="border rounded px-3 py-2"
            value={form.licenseNumber}
            onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
            placeholder="Optional"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-1">
          <label className="text-sm font-medium">Currency</label>
          <select
            className="border rounded px-3 py-2"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value })}
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
        <div className="grid gap-1">
          <label className="text-sm font-medium">Notes</label>
          <input
            className="border rounded px-3 py-2"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Internal notes"
          />
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-primary text-primary-foreground px-3 py-2"
        >
          {saving ? (isEdit ? "Updating…" : "Saving…") : (isEdit ? "Update client" : "Save client")}
        </button>
        <button
          type="button"
          className="rounded border px-3 py-2"
          onClick={() => history.back()}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
