"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Client = {
  id: string;
  name: string;
  email?: string | null;
};

type InvoiceItem = {
  name: string;
  description?: string;
  qty: number;
  unitPrice: number;
  discount?: number;
};

type Invoice = {
  id?: string;
  number: string;
  status: "DRAFT" | "SENT" | "PAID" | "CANCELLED";
  currency: string;
  clientId?: string | null;
  issueDate: string;
  dueDate: string;
  notes?: string;
  terms?: string;
  items: InvoiceItem[];
};

const emptyInvoice: Invoice = {
  number: "",
  status: "DRAFT",
  currency: "INR",
  issueDate: new Date().toISOString().split("T")[0],
  dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
  items: [],
};

export default function InvoiceEditPage({ params }: { params: { id: string } }) {
  const id = params.id;
  const router = useRouter();

  const [form, setForm] = useState<Invoice>({ ...emptyInvoice, id });
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [showAddClient, setShowAddClient] = useState(false);
  const [newClient, setNewClient] = useState<{ name: string; email?: string }>({
    name: "",
    email: "",
  });

  function set<K extends keyof Invoice>(key: K, value: any) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function updateItem(idx: number, key: keyof InvoiceItem, value: any) {
    const items = [...form.items];
    items[idx] = { ...items[idx], [key]: value };
    set("items", items);
  }

  function addItem() {
    set("items", [
      ...form.items,
      { name: "", description: "", qty: 1, unitPrice: 0, discount: 0 },
    ]);
  }

  function removeItem(idx: number) {
    set("items", form.items.filter((_, i) => i !== idx));
  }

  async function handleSaveNewClient() {
    const res = await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newClient),
    });
    if (!res.ok) return alert("Failed to add client");
    const { data } = await res.json();
    setClients((prev) => [...prev, data]);
    set("clientId", data.id);
    setShowAddClient(false);
    setNewClient({ name: "", email: "" });
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);

      // fetch clients
      const resClients = await fetch("/api/clients");
      const jClients = await resClients.json();
      if (alive) setClients(jClients.data || []);

      // fetch invoice if editing existing
      if (id !== "new") {
        const res = await fetch(`/api/invoices/${id}`);
        if (res.ok) {
          const { data } = await res.json();
          if (alive) setForm(data);
        }
      }

      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr(null);

    const method = id === "new" ? "POST" : "PUT";
    const url = id === "new" ? "/api/invoices" : `/api/invoices/${id}`;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setSaving(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(j.error || "Save failed");
      return;
    }

    const { data } = await res.json();
    router.push(`/app/invoices/${data.id}`);
  }

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <form onSubmit={onSave} className="grid gap-6 p-4">
      <h1 className="text-xl font-semibold">
        {id === "new" || form.items.length === 0
    ? "New invoice"
    : "Edit Invoice"}
      </h1>

      {/* Client selection */}
      <section className="rounded-xl bg-muted/30 p-4">
        <h2 className="text-sm font-medium mb-3">Client</h2>
        <div className="flex gap-3 items-center">
          <select
            className="border rounded px-3 py-2 flex-1"
            value={form.clientId || ""}
            onChange={(e) => set("clientId", e.target.value)}
          >
            <option value="">-- Select Client --</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="px-3 py-2 border rounded text-sm"
            onClick={() => setShowAddClient(true)}
          >
            + Add Client
          </button>
        </div>
        {showAddClient && (
          <div className="mt-3 grid gap-2 border p-3 rounded">
            <input
              type="text"
              placeholder="Client name"
              className="border rounded px-2 py-1"
              value={newClient.name}
              onChange={(e) =>
                setNewClient({ ...newClient, name: e.target.value })
              }
            />
            <input
              type="email"
              placeholder="Email"
              className="border rounded px-2 py-1"
              value={newClient.email}
              onChange={(e) =>
                setNewClient({ ...newClient, email: e.target.value })
              }
            />
            <div className="flex gap-2">
              <button
                type="button"
                className="px-3 py-1 bg-primary text-white rounded"
                onClick={handleSaveNewClient}
              >
                Save
              </button>
              <button
                type="button"
                className="px-3 py-1 border rounded"
                onClick={() => setShowAddClient(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Invoice meta */}
      <section className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm">Invoice Number</label>
          <input
            className="border rounded px-3 py-2 w-full"
            value={form.number}
            onChange={(e) => set("number", e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm">Status</label>
          <select
            className="border rounded px-3 py-2 w-full"
            value={form.status}
            onChange={(e) => set("status", e.target.value as Invoice["status"])}
          >
            <option value="DRAFT">Draft</option>
            <option value="SENT">Sent</option>
            <option value="PAID">Paid</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
        <div>
          <label className="text-sm">Issue Date</label>
          <input
            type="date"
            className="border rounded px-3 py-2 w-full"
            value={form.issueDate}
            onChange={(e) => set("issueDate", e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm">Due Date</label>
          <input
            type="date"
            className="border rounded px-3 py-2 w-full"
            value={form.dueDate}
            onChange={(e) => set("dueDate", e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm">Currency</label>
          <select
            className="border rounded px-3 py-2 w-full"
            value={form.currency}
            onChange={(e) => set("currency", e.target.value)}
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
      </section>

      {/* Items */}
      <section className="rounded-xl bg-muted/30 p-4">
        <h2 className="text-sm font-medium mb-3">Items</h2>
        <div className="space-y-3">
{form.items.map((item, idx) => (
  <div key={idx} className="grid grid-cols-[2fr_3fr_80px_100px_100px_40px] gap-2 items-end">
    {/* Name */}
    <div>
      <label className="text-xs text-muted-foreground block mb-1">Name</label>
      <input
        className="border rounded px-2 py-1 w-full"
        placeholder=""
        value={item.name}
        onChange={e => updateItem(idx, "name", e.target.value)}
      />
    </div>

    {/* Description */}
    <div>
      <label className="text-xs text-muted-foreground block mb-1">Description</label>
      <input
        className="border rounded px-2 py-1 w-full"
        placeholder=""
        value={item.description}
        onChange={e => updateItem(idx, "description", e.target.value)}
      />
    </div>

    {/* Qty */}
    <div>
      <label className="text-xs text-muted-foreground block mb-1">Qty</label>
      <input
        type="number"
        className="border rounded px-2 py-1 w-full"
        value={item.qty}
        onChange={e => updateItem(idx, "qty", e.target.value)}
      />
    </div>

    {/* Rate */}
    <div>
      <label className="text-xs text-muted-foreground block mb-1">Rate</label>
      <input
        type="number"
        className="border rounded px-2 py-1 w-full"
        value={item.unitPrice}
        onChange={e => updateItem(idx, "unitPrice", e.target.value)}
      />
    </div>

    {/* Discount */}
    <div>
      <label className="text-xs text-muted-foreground block mb-1">Discount</label>
      <input
        type="number"
        className="border rounded px-2 py-1 w-full"
        value={item.discount}
        onChange={e => updateItem(idx, "discount", e.target.value)}
      />
    </div>

    {/* Delete button */}
    <div className="flex items-center justify-center">
      <button
        type="button"
        onClick={() => removeItem(idx)}
        className="text-red-500 hover:text-red-700"
      >
        ✕
      </button>
    </div>
  </div>
))}

        </div>
        <button
          type="button"
          className="mt-3 px-3 py-2 border rounded text-sm"
          onClick={addItem}
        >
          + Add Item
        </button>
      </section>

      {/* Notes & Terms */}
      <section className="grid gap-4">
        <div>
          <label className="text-sm">Notes</label>
          <textarea
            className="border rounded px-3 py-2 w-full"
            value={form.notes || ""}
            onChange={(e) => set("notes", e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm">Terms</label>
          <textarea
            className="border rounded px-3 py-2 w-full"
            value={form.terms || ""}
            onChange={(e) => set("terms", e.target.value)}
          />
        </div>
      </section>

      {err && <p className="text-red-600 text-sm">{err}</p>}

      <button
        disabled={saving}
        className="px-4 py-2 bg-primary text-white rounded"
      >
        {saving ? "Saving..." : "Save Invoice"}
      </button>
    </form>
  );
}
