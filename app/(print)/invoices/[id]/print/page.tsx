// app/(print)/invoices/[id]/print/page.tsx
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseTotals } from "@/lib/invoices";

type PageProps = { params: { id: string }, searchParams?: { pagesize?: string } };

export default async function InvoicePrintPage({ params, searchParams }: PageProps) {
  const inv = await prisma.invoice.findUnique({
    where: { id: params.id },
    include: { items: true, client: true, user: true },
  });
  if (!inv) return notFound();

  const totals = parseTotals(inv.totals);
  const pageSize = (searchParams?.pagesize || "A4").toUpperCase();

  return (
    <div className="bg-white">
      <style>{`
        @page { size: ${pageSize}; margin: 18mm 10mm; }
        @media print { body { background: #fff; }
          .no-break { page-break-inside: avoid; break-inside: avoid; }
        }
      `}</style>

      <div className="max-w-[900px] mx-auto px-2">
        <header className="flex items-start justify-between pt-2 pb-6">
          <div>
            <h1 className="text-2xl font-semibold leading-tight">Invoice</h1>
            <div className="text-sm text-neutral-500">#{inv.number}</div>
          </div>
          <div className="text-right">
            <div className="font-medium">{inv.user?.name || "Your Company"}</div>
            {inv.user?.email ? <div className="text-sm text-neutral-500">{inv.user.email}</div> : null}
          </div>
        </header>

        <section className="grid gap-6 grid-cols-2 mb-6">
          <div>
            <div className="text-[11px] uppercase tracking-wide text-neutral-500 mb-1">From</div>
            <div className="text-sm">{inv.user?.name || "Your Company"}</div>
            {inv.user?.email ? <div className="text-sm text-neutral-500">{inv.user.email}</div> : null}
          </div>
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wide text-neutral-500 mb-1">Bill to</div>
            <div className="text-sm">{inv.client?.name || "Client"}</div>
            {inv.client?.email ? <div className="text-sm text-neutral-500">{inv.client.email}</div> : null}
          </div>
        </section>

        <section className="grid gap-2 grid-cols-5 text-sm mb-4">
          <Meta label="Issue date" value={fmtDate(inv.issueDate)} />
          <Meta label="Due date" value={fmtDate(inv.dueDate)} />
          <Meta label="Currency" value={inv.currency} />
          <Meta label="Status" value={inv.status} />
          <Meta label="Template" value={inv.templateId} />
        </section>

        <section className="mb-6">
          <table className="w-full text-sm border-collapse">
            <thead className="text-neutral-600 border-b">
              <tr>
                <th className="text-left py-2 pr-3 w-[42%]">Item</th>
                <th className="text-left py-2 pr-3">Description</th>
                <th className="text-right py-2 pr-3">Qty</th>
                <th className="text-right py-2 pr-3">Rate</th>
                <th className="text-right py-2 pr-3">Disc</th>
                <th className="text-right py-2 pr-0">Tax %</th>
              </tr>
            </thead>
            <tbody>
              {inv.items.map((it) => (
                <tr key={it.id} className="border-b">
                  <td className="py-2 pr-3 font-medium">{it.name}</td>
                  <td className="py-2 pr-3 text-neutral-600">{it.description}</td>
                  <td className="py-2 pr-3 text-right">{toFixed(it.qty, 3)}</td>
                  <td className="py-2 pr-3 text-right">{toFixed(it.unitPrice, 2)}</td>
                  <td className="py-2 pr-3 text-right">{toFixed(it.discount || 0, 2)}</td>
                  <td className="py-2 pr-0 text-right">{toFixed(it.taxRate || 0, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="grid grid-cols-5 gap-4">
          <div className="col-span-3" />
          <div className="col-span-2 no-break border rounded p-3">
            <Row label="Subtotal" value={fmt(inv.currency, totals.subtotal || 0)} />
            <Row label="Line taxes" value={fmt(inv.currency, totals.lineTaxes || 0)} />
            <Row label="Invoice discount" value={fmt(inv.currency, totals.invoiceDiscount || 0)} />
            <Row label="Invoice tax" value={fmt(inv.currency, totals.invoiceTax || 0)} />
            <div className="h-px bg-neutral-200 my-2" />
            <Row label="Total" value={fmt(inv.currency, totals.grandTotal || 0)} bold />
          </div>
        </section>

        {(inv.notes || inv.terms) && (
          <section className="grid gap-6 grid-cols-2 mt-6">
            {inv.notes ? (
              <div>
                <h3 className="text-[11px] uppercase tracking-wide text-neutral-500 mb-1">Notes</h3>
                <p className="text-sm text-neutral-700">{inv.notes}</p>
              </div>
            ) : <div />}
            {inv.terms ? (
              <div className="text-right">
                <h3 className="text-[11px] uppercase tracking-wide text-neutral-500 mb-1">Terms</h3>
                <p className="text-sm text-neutral-700">{inv.terms}</p>
              </div>
            ) : <div />}
          </section>
        )}
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] text-neutral-500">{label}</div>
      <div className="font-medium">{value}</div>
    </div>
  );
}
function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-neutral-600">{label}</span>
      <span className={`text-sm ${bold ? "font-semibold" : "font-medium"}`}>{value}</span>
    </div>
  );
}
function fmtDate(d?: Date | string | null) {
  if (!d) return "N A";
  const dd = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat(undefined, { day: "2-digit", month: "short", year: "numeric" }).format(dd);
}
function fmt(currency: string, n: number) {
  try { return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n || 0); }
  catch { return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n || 0); }
}
function toFixed(n: any, d: number) { return Number(n || 0).toFixed(d); }
