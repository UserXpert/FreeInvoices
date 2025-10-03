"use client";

import { Widget } from "@/components/ui/Widget";
import { fmtAmount } from "@/lib/money";

export function DashboardWidgets({
  clientsCount,
  itemsCount,
  invoicesCount,
  billedTotal,
  paidTotal,
  outstandingTotal,
  currency,
}: {
  clientsCount: number;
  itemsCount: number;
  invoicesCount: number;
  billedTotal: number;
  paidTotal: number;
  outstandingTotal: number;
  currency: string;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Widget title="Clients" value={String(clientsCount)} href="/app/clients" />
      <Widget title="Items" value={String(itemsCount)} href="/app/items" />
      <Widget title="Invoices" value={String(invoicesCount)} href="/app/invoices" />
      <div className="border rounded-lg p-4">
        <div className="text-sm text-muted-foreground">Billed total</div>
        <div className="text-2xl font-semibold mt-1">{fmtAmount(billedTotal, currency)}</div>
        <div className="text-xs text-muted-foreground mt-1">
          Paid {fmtAmount(paidTotal, currency)}, Outstanding {fmtAmount(outstandingTotal, currency)}
        </div>
      </div>
    </div>
  );
}
