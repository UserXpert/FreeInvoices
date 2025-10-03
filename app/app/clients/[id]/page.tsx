"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Client = {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  shippingAddressLine1?: string | null;
  shippingAddressLine2?: string | null;
  taxId?: string | null;
  taxNumber?: string | null;
  licenseNumber?: string | null;
  currency?: string | null;
  notes?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

type Invoice = {
  id: string;
  number: string;
  status: "DRAFT" | "SENT" | "PAID" | "CANCELLED";
  currency: string;
  clientId?: string | null;
  createdAt?: string;
};

const emptyClient: Client = {
  id: "",
  name: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  shippingAddressLine1: "",
  shippingAddressLine2: "",
  taxId: "",
  taxNumber: "",
  licenseNumber: "",
  currency: "INR",
  notes: "",
};

export default function ClientEditPage({ params }: { params: { id: string } }) {
  // guard, fixes "params is possibly null"
  if (!params?.id) {
    return <div className="p-4 text-sm text-red-600">Client id is missing</div>;
  }

  const id = params.id;
  const router = useRouter();

  const [form, setForm] = useState<Client>({ ...emptyClient, id });
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [err, setErr] = useState<string | null>(null);

  function set<K extends keyof Client>(key: K, value: string) {
    setForm(f => ({ ...f, [key]: value }));
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr(null);

      const res = await fetch(`/api/clients/${id}`);
      if (!res.ok) {
        setErr("Client not found");
        setLoading(false);
        return;
      }
      const { data } = await res.json();
      if (!alive) return;

      setForm({
        ...emptyClient,
        ...data,
        currency: data.currency ?? "INR",
      });

      const invRes = await fetch(`/api/invoices`);
      const invJson = await invRes.json().catch(() => ({ data: [] }));
      const all: Invoice[] = invJson.data || [];
      setInvoices(all.filter(i => i.clientId === id));
      setLoading(false);
    })();

    return () => {
      alive = false;
    };
  }, [id]);

  const recent = useMemo(() => {
    const s = [...invoices].sort((a, b) => {
      const ta = new Date(a.createdAt || 0).getTime();
      const tb = new Date(b.createdAt || 0).getTime();
      return tb - ta;
    });
    return s.slice(0, 6);
  }, [invoices]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);

    const res = await fetch(`/api/clients/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error || "Save failed");
      return;
    }
  }

  async function onDelete() {
    const ok = window.confirm("Delete this client, this cannot be undone");
    if (!ok) return;

    setDeleting(true);
    const res = await fetch(`/api/clients/${id}`, { method: "DELETE" });
    setDeleting(false);

    if (!res.ok) {
      setErr("Delete failed");
      return;
    }
    router.replace("/app/clients");
  }

  if (loading) {
    return <div className="p-4 text-sm text-muted-foreground">Loading client...</div>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      {/* Edit form */}
      <form onSubmit={onSave} className="grid gap-6">
        <div className="flex items-start justify-between">
          <div>
            <Link href="/app/clients" className="text-sm text-muted-foreground hover:underline">Back to clients</Link>
            <h1 className="text-xl font-semibold mt-1">Edit Client</h1>
            <p className="text-sm text-muted-foreground">Update client details and save.</p>
          </div>
          <button type="button" onClick={onDelete} disabled={deleting} className="rounded px-3 py-2 border">
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>

        {/* Client Identity */}
        <section className="rounded-xl bg-muted/30 p-4">
          <h2 className="text-sm font-medium mb-3">Client Identity</h2>
          <div className="grid gap-3">
            <div className="grid gap-1">
              <label className="text-sm">Name <span className="text-red-600">*</span></label>
              <input className="border rounded px-3 py-2" value={form.name} onChange={e => set("name", e.target.value)} required />
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="rounded-xl bg-muted/30 p-4">
          <h2 className="text-sm font-medium mb-3">Contact Details</h2>
          <div className="grid gap-3">
            <div className="grid gap-1">
              <label className="text-sm">Phone</label>
              <input className="border rounded px-3 py-2" value={form.phone ?? ""} onChange={e => set("phone", e.target.value)} />
            </div>
            <div className="grid gap-1">
              <label className="text-sm">Email</label>
              <input className="border rounded px-3 py-2" value={form.email ?? ""} onChange={e => set("email", e.target.value)} />
            </div>
            <div className="grid gap-1">
              <label className="text-sm">Address Line 1</label>
              <input className="border rounded px-3 py-2" value={form.addressLine1 ?? ""} onChange={e => set("addressLine1", e.target.value)} />
            </div>
            <div className="grid gap-1">
              <label className="text-sm">Address Line 2</label>
              <input className="border rounded px-3 py-2" value={form.addressLine2 ?? ""} onChange={e => set("addressLine2", e.target.value)} />
            </div>
          </div>
        </section>

        {/* Shipping */}
        <section className="rounded-xl bg-muted/30 p-4">
          <h2 className="text-sm font-medium mb-3">Shipping Address</h2>
          <div className="grid gap-3">
            <div className="grid gap-1">
              <label className="text-sm">Address Line 1</label>
              <input className="border rounded px-3 py-2" value={form.shippingAddressLine1 ?? ""} onChange={e => set("shippingAddressLine1", e.target.value)} />
            </div>
            <div className="grid gap-1">
              <label className="text-sm">Address Line 2</label>
              <input className="border rounded px-3 py-2" value={form.shippingAddressLine2 ?? ""} onChange={e => set("shippingAddressLine2", e.target.value)} />
            </div>
          </div>
        </section>

        {/* Legal */}
        <section className="rounded-xl bg-muted/30 p-4">
          <h2 className="text-sm font-medium mb-3">Legal and Tax Info</h2>
          <div className="grid gap-3">
            <div className="grid gap-1">
              <label className="text-sm">Tax ID</label>
              <input className="border rounded px-3 py-2" value={form.taxId ?? ""} onChange={e => set("taxId", e.target.value)} />
            </div>
            <div className="grid gap-1">
              <label className="text-sm">Tax Number</label>
              <input className="border rounded px-3 py-2" value={form.taxNumber ?? ""} onChange={e => set("taxNumber", e.target.value)} />
            </div>
            <div className="grid gap-1">
              <label className="text-sm">License Number</label>
              <input className="border rounded px-3 py-2" value={form.licenseNumber ?? ""} onChange={e => set("licenseNumber", e.target.value)} />
            </div>
          </div>
        </section>

        {/* Preferences */}
        <section className="rounded-xl bg-muted/30 p-4">
          <h2 className="text-sm font-medium mb-3">Preferences</h2>
          <div className="grid gap-3">
            <div className="grid gap-1">
              <label className="text-sm">Default Currency</label>
              <select className="border rounded px-3 py-2" value={form.currency ?? "INR"} onChange={e => set("currency", e.target.value)}>
                <option value="INR">INR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </div>
            <div className="grid gap-1">
              <label className="text-sm">Client Detail, not shown on invoice</label>
              <textarea className="border rounded px-3 py-2 min-h-[80px]" value={form.notes ?? ""} onChange={e => set("notes", e.target.value)} />
            </div>
          </div>
        </section>

        {err ? <p className="text-sm text-red-600">{err}</p> : null}

        <div className="flex gap-2">
          <button disabled={saving} className="rounded px-4 py-2 bg-primary text-primary-foreground">
            {saving ? "Saving..." : "Save changes"}
          </button>
          <button type="button" onClick={() => setForm({ ...emptyClient, id })} className="rounded px-4 py-2 border">
            Reset
          </button>
        </div>
      </form>

      {/* Sidebar summary */}
      <aside className="space-y-4">
        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-medium mb-2">Summary</h3>
          <div className="text-sm">
            <div><span className="text-muted-foreground">Created</span>, {form.createdAt ? new Date(form.createdAt).toLocaleDateString() : "N A"}</div>
            <div><span className="text-muted-foreground">Updated</span>, {form.updatedAt ? new Date(form.updatedAt).toLocaleDateString() : "N A"}</div>
            <div><span className="text-muted-foreground">Invoices</span>, {invoices.length}</div>
            <div><span className="text-muted-foreground">Currency</span>, {form.currency}</div>
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="text-sm font-medium mb-2">Recent invoices</h3>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">No invoices yet.</p>
          ) : (
            <ul className="text-sm space-y-2">
              {recent.map(inv => (
                <li key={inv.id} className="flex items-center justify-between">
                  <span>{inv.number}</span>
                  <span className="text-xs text-muted-foreground">{inv.status}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3">
            <Link href="/app/invoices" className="text-sm underline">Go to invoices</Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
