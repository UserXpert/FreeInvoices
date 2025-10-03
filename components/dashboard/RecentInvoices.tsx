"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { parseTotals } from "@/lib/invoices";
import { fmtAmount } from "@/lib/money";

export type RecentInvoice = {
  id: string;
  number: string;
  status: "DRAFT" | "SENT" | "PAID" | "CANCELLED";
  currency: string;
  totals?: any;
  issueDate?: string;
};

export function RecentInvoices({ invoices }: { invoices: RecentInvoice[] }) {
  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-medium">Recent invoices</h2>
        <Link href="/app/invoices" className="text-sm text-primary flex items-center gap-1">
          View all <ArrowRight size={14} />
        </Link>
      </div>

      {invoices.length === 0 ? (
        <p className="text-sm text-muted-foreground">No invoices yet.</p>
      ) : (
        <ul className="divide-y">
          {invoices.map((inv) => {
            const { grandTotal = 0 } = parseTotals(inv.totals);
            return (
              <li key={inv.id}>
                <Link
                  href={`/app/invoices/${inv.id}`}
                  className="py-2 px-2 rounded hover:bg-muted/40 flex items-center justify-between"
                >
                  {/* Left */}
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-sm truncate">{inv.number}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-2">
                      <StatusPill status={inv.status} />
                      {inv.issueDate ? new Date(inv.issueDate).toLocaleDateString() : "N/A"}
                    </div>
                  </div>

                  {/* Right */}
                  <div className="text-right shrink-0 ml-3">
                    <div className="text-xs bg-muted px-2 py-1 rounded inline-block mb-1">
                      {inv.currency}
                    </div>
                    <div className="text-sm font-medium leading-none">
                      {fmtAmount(Number(grandTotal || 0), inv.currency)}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: RecentInvoice["status"] }) {
  const map: Record<RecentInvoice["status"], string> = {
    DRAFT: "bg-gray-200 text-gray-800",
    SENT: "bg-blue-100 text-blue-700",
    PAID: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-[10px] font-medium uppercase ${map[status]}`}
    >
      {status}
    </span>
  );
}
