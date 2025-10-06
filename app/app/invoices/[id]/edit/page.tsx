// app/app/invoices/[id]/edit/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Save } from "lucide-react";

// Reusable branding section
import BrandingCard, { BrandOptions } from "@/components/invoices/BrandingCard";

// Section components you already use
import InvoiceMeta from "@/components/invoices/InvoiceMeta";
import ClientCard from "@/components/invoices/ClientCard";
import ItemsCard, { LineItem, CatalogItem } from "@/components/invoices/ItemsCard";
import InvoiceSummary from "@/components/invoices/InvoiceSummary";
import NotesCard from "@/components/invoices/NotesCard";
import TermsCard from "@/components/invoices/TermsCard";
import AttachmentsCard from "@/components/invoices/AttachmentsCard";

// Types
type Client = { id: string; name: string; email?: string | null };

type InvoiceItem = {
  name: string;
  description?: string;
  qty: number;
  unitPrice: number;
  discount?: number;
  taxRate?: number;
  lineTotal?: number;
};

type LoadedInvoice = {
  id: string;
  number: string;
  status: string; // backend may be lowercase
  currency: string;
  clientId?: string | null;
  issueDate: string | Date;
  dueDate: string | Date;
  notes?: string | null;
  terms?: string | null;
  items: InvoiceItem[];
  brandOptions?: string | Record<string, unknown> | null;
};

type FormInvoice = {
  number: string;
  status: "DRAFT" | "SENT" | "PAID" | "CANCELLED";
  currency: string;
  clientId?: string | null;
  issueDate: string;
  dueDate: string;
  notes?: string;
  terms?: string;
};

export default function EditInvoicePage({ params }: { params: { id: string } }) {
  const id = params.id;
  const router = useRouter();

  // form state
  const [form, setForm] = useState<FormInvoice | null>(null);
  const [brandOptions, setBrandOptions] = useState<BrandOptions>({});
  const [items, setItems] = useState<LineItem[]>([]);

  // lists
  const [clients, setClients] = useState<Client[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);

  // ui state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // load invoice + lists
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);

        const [cRes, iRes, invRes] = await Promise.all([
          fetch("/api/clients", { cache: "no-store" }),
          fetch("/api/items", { cache: "no-store" }),
          fetch(`/api/invoices/${id}`, { cache: "no-store" }),
        ]);

        const [cJson, iJson, invJson] = await Promise.all([
          cRes.json(),
          iRes.json(),
          invRes.json(),
        ]);

        if (!alive) return;

        setClients(cJson.data || []);
        setCatalog(iJson.data || []);

        if (!invRes.ok) {
          throw new Error(invJson?.error || "Failed to load invoice");
        }

        const inv: LoadedInvoice = invJson.data;

        // map backend status to uppercase variant used in your UI
        const uiStatus =
          String(inv.status || "")
            .toUpperCase()
            .replace("OVERDUE", "CANCELLED") as FormInvoice["status"] | "OVERDUE";

        const issueDate = inv.issueDate ? new Date(inv.issueDate) : new Date();
        const dueDate = inv.dueDate ? new Date(inv.dueDate) : new Date();

        setForm({
          number: inv.number,
          status: (["DRAFT", "SENT", "PAID", "CANCELLED"].includes(uiStatus)
            ? (uiStatus as FormInvoice["status"])
            : "DRAFT"),
          currency: inv.currency || "INR",
          clientId: inv.clientId ?? null,
          issueDate: issueDate.toISOString().slice(0, 10),
          dueDate: dueDate.toISOString().slice(0, 10),
          notes: inv.notes ?? "",
          terms: inv.terms ?? "",
        });

        // items for the editor
        setItems(
          (inv.items || []).map((it) => ({
            name: it.name,
            description: it.description || "",
            qty: Number(it.qty || 0),
            unitPrice: Number(it.unitPrice || 0),
            discount: Number(it.discount || 0),
            taxRate: Number(it.taxRate || 0),
          }))
        );

        // brand options parse
        const bo = parseMaybeJson(inv.brandOptions) as BrandOptions;
        setBrandOptions({
          logoDataUrl: typeof bo.logoDataUrl === "string" ? bo.logoDataUrl : undefined,
          signatureDataUrl:
            typeof bo.signatureDataUrl === "string" ? bo.signatureDataUrl : undefined,
        });
      } catch (e: any) {
        if (alive) setErr(e?.message || "Failed to load");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  function setField<K extends keyof FormInvoice>(key: K, value: FormInvoice[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
  }

  // totals same as new page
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

  const fmt = (n: number) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: form?.currency || "INR",
      }).format(n || 0);
    } catch {
      return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(
        n || 0
      );
    }
  };

  async function onSave() {
    if (!form) return;
    setSaving(true);
    setErr(null);
    try {
      // backend stores status often in lowercase, keep it consistent
      const statusToSave = String(form.status || "").toLowerCase();

      const res = await fetch(`/api/invoices/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number: form.number,
          status: statusToSave,
          currency: form.currency,
          clientId: form.clientId ?? null,
          issueDate: form.issueDate,
          dueDate: form.dueDate,
          notes: form.notes || null,
          terms: form.terms || null,
          totals,
          items: items.map((it) => ({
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
          brandOptions, // object is fine, your API stringifies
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

  if (loading || !form) return <div className="p-4">Loading...</div>;

  return (
    <div className="min-h-screen bg-muted/50 pb-32">
      {/* Page header */}
      <div className="px-4 py-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold">Edit invoice</h1>
        <Link href={`/app/invoices/${id}`} className="text-sm font-medium text-blue-600 hover:underline">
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
          onChange={(patch) => setForm({ ...form, ...patch })}
        />

        {/* 2. Client picker */}
        <ClientCard
          clients={clients}
          value={form.clientId || ""}
          onChange={(idVal) => setField("clientId", idVal || null)}
          onClientCreated={(c) => setClients((prev) => [...prev, c])}
        />

        {/* 3. Branding */}
        <BrandingCard value={brandOptions} onChange={setBrandOptions} />

        {/* 4. Items editor */}
        <ItemsCard catalog={catalog} value={items} onChange={setItems} currency={form.currency} />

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
            onClick={() => router.push(`/app/invoices/${id}`)}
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

/* utils */
function parseMaybeJson(input: unknown) {
  if (!input) return {};
  if (typeof input === "string") {
    try {
      return JSON.parse(input);
    } catch {
      return {};
    }
  }
  if (typeof input === "object") return input;
  return {};
}
