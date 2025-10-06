// app/app/invoices/new/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Save } from "lucide-react";

// Reusable branding section
import BrandingCard, { BrandOptions } from "@/components/invoices/BrandingCard";

// Section components you created in components/invoices/*
import InvoiceMeta from "@/components/invoices/InvoiceMeta";
import ClientCard from "@/components/invoices/ClientCard";
import ItemsCard, { LineItem, CatalogItem } from "@/components/invoices/ItemsCard";
import InvoiceSummary from "@/components/invoices/InvoiceSummary";
import NotesCard from "@/components/invoices/NotesCard";
import TermsCard from "@/components/invoices/TermsCard";
import AttachmentsCard from "@/components/invoices/AttachmentsCard";

// Types
type Client = { id: string; name: string; email?: string | null };

export type InvoiceItem = {
  name: string;
  description?: string;
  qty: number;
  unitPrice: number;
  discount?: number;
  taxRate?: number;
};

export type Invoice = {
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
  number: "INV-2025-0001",
  status: "DRAFT",
  currency: "INR",
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  items: [],
};

export default function NewInvoicePage() {
  const router = useRouter();

  // state hooks must be inside the component
  const [form, setForm] = useState<Invoice>({ ...emptyInvoice });
  const [clients, setClients] = useState<Client[]>([]);
  const [items, setItems] = useState<LineItem[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // new, branding options
  const [brandOptions, setBrandOptions] = useState<BrandOptions>({});

  // load clients + items catalog
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [cRes, iRes] = await Promise.all([
          fetch("/api/clients", { cache: "no-store" }),
          fetch("/api/items", { cache: "no-store" }),
        ]);
        const [cJson, iJson] = await Promise.all([cRes.json(), iRes.json()]);
        if (!alive) return;
        setClients(cJson.data || []);
        setCatalog(iJson.data || []);
      } finally {
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  // field helpers
  function setField<K extends keyof Invoice>(key: K, value: Invoice[K]) {
    setForm(f => ({ ...f, [key]: value }));
  }

  // totals
  const totals = useMemo(() => {
    let subtotal = 0;
    let lineTaxes = 0;
    for (const it of items) {
      const base = Math.max(
        0,
        Number(it.qty || 0) * Number(it.unitPrice || 0) - Number(it.discount || 0)
      );
      subtotal += base;
      lineTaxes += base * (Number(it.taxRate || 0) / 100);
    }
    const invoiceDiscount = 0;
    const invoiceTax = 0;
    const grandTotal = subtotal - invoiceDiscount + lineTaxes + invoiceTax;
    return { subtotal, lineTaxes, invoiceDiscount, invoiceTax, grandTotal };
  }, [items]);

  // currency format
  const fmt = (n: number) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: form.currency || "INR",
      }).format(n || 0);
    } catch {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: "USD",
      }).format(n || 0);
    }
  };

  // save invoice
  async function onSave() {
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          totals,
          items: items.map(it => ({
            name: it.name,
            description: it.description || "",
            qty: Number(it.qty || 0),
            unitPrice: Number(it.unitPrice || 0),
            discount: Number(it.discount || 0),
            taxRate: Number(it.taxRate || 0),
            lineTotal:
              Math.max(
                0,
                Number(it.qty || 0) * Number(it.unitPrice || 0) - Number(it.discount || 0)
              ) * (1 + Number(it.taxRate || 0) / 100),
          })),
          // include branding, backend stringifies it to your schema
          brandOptions,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Save failed");
      }
      const { data } = await res.json();
      router.replace(`/app/invoices/${data.id}`);
    } catch (e: any) {
      setErr(e.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <div className="min-h-screen bg-muted/50 pb-32">
      {/* Page header */}
      <div className="px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold">New invoice</h1>
        <Link href="/app/" className="text-sm font-medium text-blue-600 hover:underline">
          Cancel
        </Link>
      </div>

      <div className="p-3 space-y-4 max-w-screen-sm mx-auto">
        {/* 1. Meta */}
        <InvoiceMeta
          number={form.number}
          issueDate={form.issueDate}
          dueDate={form.dueDate}
          status={form.status}
          currency={form.currency}
          onChange={(patch) => setForm(f => ({ ...f, ...patch }))}
        />

        {/* 2. Client picker */}
        <ClientCard
          clients={clients}
          value={form.clientId || ""}
          onChange={(id) => setField("clientId", id || null)}
          onClientCreated={(c) => setClients(prev => [...prev, c])}
        />
        {/* 3. Branding, reusable, new */}
        <BrandingCard value={brandOptions} onChange={setBrandOptions} />

        {/* 4. Items editor */}
        <ItemsCard
          catalog={catalog}
          value={items}
          onChange={setItems}
          currency={form.currency}
        />

        {/* 5. Summary */}
        <InvoiceSummary
          lineTaxes={totals.lineTaxes}
          invoiceDiscount={totals.invoiceDiscount}
          invoiceTax={totals.invoiceTax}
          grandTotal={totals.grandTotal}
          currency={form.currency}
          subtotal={totals.subtotal}
          fmt={fmt}
        />

        {/* 6. Notes and terms */}
        <NotesCard value={form.notes || ""} onChange={(v) => setField("notes", v)} />
        <TermsCard value={form.terms || ""} onChange={(v) => setField("terms", v)} />

        {/* 7. Attachments */}
        <AttachmentsCard />

        {err ? <p className="text-sm text-red-600">{err}</p> : null}
      </div>

      {/* Sticky bottom actions */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="mx-auto max-w-screen-sm p-3 flex gap-3">
          <button
            type="button"
            className="flex-1 inline-flex items-center justify-center gap-2 border rounded-lg py-2 text-sm font-medium"
            onClick={() => alert("Preview becomes available after save")}
            title="Preview"
          >
            <Eye className="h-4 w-4" />
            Preview
          </button>
          <button
            type="button"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 text-white rounded-lg py-2 text-sm font-semibold disabled:opacity-60"
            onClick={onSave}
            disabled={saving}
            title="Save invoice"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
