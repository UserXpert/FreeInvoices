// components/dashboard/InvoiceStatusSummary.tsx
"use client";

export function InvoiceStatusSummary({
  counts,
}: {
  counts: { draft: number; sent: number; paid: number; cancelled: number };
}) {
  const rows = [
    { label: "Draft", value: counts.draft, color: "bg-gray-300" },
    { label: "Sent", value: counts.sent, color: "bg-blue-400" },
    { label: "Paid", value: counts.paid, color: "bg-green-500" },
    { label: "Cancelled", value: counts.cancelled, color: "bg-red-400" },
  ];
  return (
    <div className="border rounded-lg p-4">
      <h2 className="text-sm font-medium mb-3">Invoice status</h2>
      <div className="grid gap-2 sm:grid-cols-2">
        {rows.map(r => (
          <div key={r.label} className="flex items-center justify-between rounded bg-muted/40 p-2">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${r.color}`} />
              <span className="text-sm">{r.label}</span>
            </div>
            <span className="font-semibold">{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
