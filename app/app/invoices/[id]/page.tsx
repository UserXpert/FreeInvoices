"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Client = { id: string; name: string; email?: string | null };
type InvoiceItem = { name: string; description?: string; qty: number; unitPrice: number; discount?: number };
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
  client?: Client | null;
  totalFormatted?: string;
};

export default function InvoiceDetailsPage({ params }: { params: { id: string } }) {
  const id = params.id;
  const router = useRouter();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const [rc, ri] = await Promise.all([fetch("/api/clients"), fetch(`/api/invoices/${id}`)]);
        const jc = await rc.json();
        const ji = await ri.json();
        if (!ri.ok) throw new Error(ji?.error || "Failed to load invoice");
        if (alive) {
          setClients(jc.data || []);
          setInvoice(ji.data);
        }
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

  const fmtAmount = (n: number, currency: string) => {
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(n || 0));
    } catch {
      return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(Number(n || 0));
    }
  };

  const totals = useMemo(() => {
    if (!invoice) return { grandTotal: 0 };
    const sub = invoice.items.reduce((acc, it) => {
      const qty = Number(it.qty || 0);
      const rate = Number(it.unitPrice || 0);
      const disc = Number(it.discount || 0);
      const line = Math.max(qty * rate - disc, 0);
      return acc + line;
    }, 0);
    return { grandTotal: sub };
  }, [invoice]);

  if (loading) return <div className="p-4">Loading...</div>;
  if (err) return <div className="p-4 text-red-600">{err}</div>;
  if (!invoice) return <div className="p-4">Not found</div>;

  const clientName = invoice.client?.name ?? clients.find(c => c.id === invoice.clientId)?.name ?? "N A";

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between">
        <h1 className="text-xl font-semibold">Invoice {invoice.number}</h1>
        <div className="flex gap-2">
          <button
            className="px-3 py-2 border rounded text-sm"
            onClick={() => router.push(`/app/invoices/${id}/edit`)}
          >
            Edit
          </button>
        </div>
      </div>

      <section className="grid gap-2">
        <div><span className="text-muted-foreground text-sm">Client</span><div>{clientName}</div></div>
        <div><span className="text-muted-foreground text-sm">Status</span><div>{invoice.status}</div></div>
        <div className="grid grid-cols-2 gap-4">
          <div><span className="text-muted-foreground text-sm">Issue date</span><div>{invoice.issueDate}</div></div>
          <div><span className="text-muted-foreground text-sm">Due date</span><div>{invoice.dueDate}</div></div>
        </div>
        <div><span className="text-muted-foreground text-sm">Currency</span><div>{invoice.currency}</div></div>
        <div><span className="text-muted-foreground text-sm">Total</span><div>{invoice.totalFormatted ?? fmtAmount(totals.grandTotal, invoice.currency)}</div></div>
      </section>

      <section className="rounded-xl bg-muted/30 p-4">
        <h2 className="text-sm font-medium mb-3">Items</h2>
        {invoice.items?.length ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="[&>th]:px-2 [&>th]:py-1 text-left text-muted-foreground">
                <th>Name</th>
                <th>Description</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Rate</th>
                <th className="text-right">Discount</th>
                <th className="text-right">Line total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((it, idx) => {
                const line = Math.max(Number(it.qty || 0) * Number(it.unitPrice || 0) - Number(it.discount || 0), 0);
                return (
                  <tr key={idx} className="[&>td]:px-2 [&>td]:py-1 border-t">
                    <td>{it.name}</td>
                    <td className="text-muted-foreground">{it.description}</td>
                    <td className="text-right">{it.qty}</td>
                    <td className="text-right">{fmtAmount(Number(it.unitPrice || 0), invoice.currency)}</td>
                    <td className="text-right">{fmtAmount(Number(it.discount || 0), invoice.currency)}</td>
                    <td className="text-right font-medium">{fmtAmount(line, invoice.currency)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="text-muted-foreground">No items</div>
        )}
      </section>

      {invoice.notes ? (
        <section>
          <h3 className="text-sm font-medium mb-1">Notes</h3>
          <p className="text-sm">{invoice.notes}</p>
        </section>
      ) : null}

      {invoice.terms ? (
        <section>
          <h3 className="text-sm font-medium mb-1">Terms</h3>
          <p className="text-sm">{invoice.terms}</p>
        </section>
      ) : null}
    </div>
  );
}
