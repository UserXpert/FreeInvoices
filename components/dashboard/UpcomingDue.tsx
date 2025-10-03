"use client";

import { fmtAmount } from "@/lib/money";
import { parseTotals } from "@/lib/invoices";

export type UpcomingInvoice = {
  id: string;
  number: string;
  status: "DRAFT" | "SENT" | "PAID" | "CANCELLED";
  currency: string;
  totals?: any;
  dueDate?: string;
};

export function UpcomingDue({ invoices }: { invoices: UpcomingInvoice[] }) {
  if (!invoices.length) {
    return (
      <div className="border rounded-lg p-4">
        <h2 className="text-sm font-medium mb-3">Due in next 7 days</h2>
        <p className="text-sm text-muted-foreground">Nothing due soon.</p>
      </div>
    );
  }

  return (
    <div className="border rounded-lg p-4">
      <h2 className="text-sm font-medium mb-3">Due in next 7 days</h2>
      <ul className="divide-y text-sm">
        {invoices.map((inv) => {
          const { grandTotal = 0 } = parseTotals(inv.totals);
          return (
            <li key={inv.id} className="py-2 flex items-center justify-between">
              <div className="min-w-0">
                <div className="font-medium truncate">{inv.number}</div>
                <div className="text-xs text-muted-foreground">
                  Due {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "N A"}
                </div>
              </div>
              <div className="text-right shrink-0 ml-3">
                <div className="text-xs bg-muted px-2 py-1 rounded inline-block mb-1">
                  {inv.currency}
                </div>
                <div className="font-medium">
                  {fmtAmount(Number(grandTotal || 0), inv.currency)}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
