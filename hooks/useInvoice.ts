import { useEffect, useState, useMemo } from "react";

export type Client = { id: string; name: string; email?: string | null };
export type InvoiceItem = { name: string; description?: string; qty: number; unitPrice: number; discount?: number; lineTotal?: number };
export type Invoice = {
  id?: string;
  number: string;
  status: string;
  currency: string;
  clientId?: string | null;
  issueDate: string | Date;
  dueDate: string | Date;
  notes?: string | null;
  terms?: string | null;
  items: InvoiceItem[];
  client?: Client | null;
  totals?: any;
  brandOptions?: any;
  templateId?: string | null;
};

export function useInvoice(id: string) {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const r = await fetch(`/api/invoices/${id}`, { cache: "no-store" });
        const j = await r.json();
        if (!r.ok) throw new Error(j?.error || "Failed to load invoice");
        if (alive) setInvoice(j.data);
      } catch (e: any) {
        if (alive) setErr(e?.message || "Failed to load");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [id]);

  const totals = useMemo(() => {
    if (!invoice) return { grandTotal: 0 };
    try {
      const t = typeof invoice.totals === "string" ? JSON.parse(invoice.totals) : invoice.totals;
      if (t && t.grandTotal != null) return t;
    } catch {}
    const sub = (invoice.items || []).reduce((acc, it) => {
      const line = it.lineTotal != null
        ? Number(it.lineTotal)
        : Math.max(Number(it.qty || 0) * Number(it.unitPrice || 0) - Number(it.discount || 0), 0);
      return acc + line;
    }, 0);
    return { grandTotal: sub };
  }, [invoice]);

  async function patch(data: Partial<Invoice>) {
    if (!invoice?.id) return;
    const res = await fetch(`/api/invoices/${invoice.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(await res.text());
    const { data: updated } = await res.json();
    setInvoice(updated);
    return updated as Invoice;
  }

  return { invoice, setInvoice, totals, loading, err, patch };
}
