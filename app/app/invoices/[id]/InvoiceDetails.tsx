// app/app/invoices/[id]/InvoiceDetails.tsx
"use client";

import { useEffect, useState } from "react";

export default function InvoiceDetails({ id }: { id: string }) {
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/invoices/${id}`);
        if (!res.ok) throw new Error("Failed to load invoice");
        const { data } = await res.json();
        if (alive) setInvoice(data);
      } catch (err: any) {
        if (alive) setError(err.message ?? "Error loading invoice");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) return <div className="p-4">Loading…</div>;
  if (error) return <div className="p-4 text-red-600">{error}</div>;
  if (!invoice) return <div className="p-4">No data</div>;

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Invoice {invoice.number}</h1>
      <p><strong>Client:</strong> {invoice.client?.name ?? "N/A"}</p>
      <p><strong>Status:</strong> {invoice.status}</p>
      <p><strong>Total:</strong> {invoice.totalFormatted}</p>
      <p><strong>Issued:</strong> {invoice.issueDate}</p>
      <p><strong>Due:</strong> {invoice.dueDate}</p>

      <div>
        <h2 className="font-medium mt-4 mb-2">Items</h2>
        <ul className="list-disc pl-6 space-y-1">
          {invoice.items?.map((it: any, idx: number) => (
            <li key={idx}>
              {it.qty} × {it.name} @ {it.unitPrice} {invoice.currency}
            </li>
          ))}
        </ul>
      </div>

      {invoice.notes && (
        <p><strong>Notes:</strong> {invoice.notes}</p>
      )}
      {invoice.terms && (
        <p><strong>Terms:</strong> {invoice.terms}</p>
      )}
    </div>
  );
}
