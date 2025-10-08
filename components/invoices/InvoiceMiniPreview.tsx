// components/invoices/InvoiceMiniPreview.tsx
"use client";

export default function InvoiceMiniPreview({
  invoice,
  total,
  brand,
}: {
  invoice: any;
  total: number;
  brand?: { logoDataUrl?: string; signatureDataUrl?: string; companyName?: string };
}) {
  const logo = brand?.logoDataUrl;
  const sign = brand?.signatureDataUrl;
  const companyName = brand?.companyName?.trim();

  return (
    <div className="relative h-full w-full p-4 text-[11px]">
      {/* Header row */}
      <div className="flex items-start justify-between">
        {/* Left side: logo + branding + bill-to */}
        <div className="min-w-[40%]">
          <div className="flex items-center gap-2">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo}
                alt="Logo"
                className="h-8 w-auto max-w-[120px] object-contain"
              />
            ) : null}
            {companyName ? (
              <div className="font-semibold tracking-tight">{companyName}</div>
            ) : null}
          </div>

          {/* Bill to client name always on next row */}
          <div className="mt-5 font-medium">
            <span className="text-[10px] text-neutral-500">Bill to: </span>{invoice.client?.name || "Client"}
          </div>
          <div className="font-medium">
            <span className="text-[10px] text-neutral-500"></span>{invoice.client?.taxId || ""}
          </div>
          <div className="font-medium">
            <span className="text-[10px] text-neutral-500"></span>{invoice.client?.phone || ""}
          </div>
        </div>

        {/* Right side meta, labels left, values right aligned */}
        <div className="grid grid-cols-[auto_1fr] gap-x-3 text-right">
          <div className="text-left font-semibold">INVOICE #</div>
          <div>{invoice.number}</div>

          <div className="text-left font-semibold">DATE</div>
          <div>
            {invoice.issueDate
              ? new Date(invoice.issueDate).toLocaleDateString()
              : "N A"}
          </div>

          <div className="text-left font-semibold">DUE DATE</div>
          <div>
            {invoice.dueDate
              ? new Date(invoice.dueDate).toLocaleDateString()
              : "N A"}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 border rounded">
        <table className="w-full">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th className="p-2 text-left">Description</th>
              <th className="p-2 text-right">QTY</th>
              <th className="p-2 text-right">Price</th>
              <th className="p-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {(invoice.items || []).map((it: any, idx: number) => {
              const amt =
                it.lineTotal != null
                  ? Number(it.lineTotal)
                  : Math.max(
                      Number(it.qty || 0) * Number(it.unitPrice || 0) -
                        Number(it.discount || 0),
                      0
                    );
              return (
                <tr key={idx} className="border-t">
                  <td className="p-2">{it.name}</td>
                  <td className="p-2 text-right">{it.qty}</td>
                  <td className="p-2 text-right">
                    {Number(it.unitPrice || 0).toLocaleString()}
                  </td>
                  <td className="p-2 text-right">{amt.toLocaleString()}</td>
                </tr>
              );
            })}
            <tr className="border-t bg-neutral-50">
              <td className="p-2 font-medium" colSpan={3}>
                TOTAL
              </td>
              <td className="p-2 text-right font-semibold">
                {total.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Signature */}
      {sign ? (
        <div className="mt-6 flex justify-end">
          <div className="text-right">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sign}
              alt="Signature"
              className="mx-auto max-h-14 w-auto object-contain"
            />
            <div className="text-[10px] text-neutral-500 mt-1">
              Signature
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
