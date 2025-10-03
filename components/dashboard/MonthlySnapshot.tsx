"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Kpi } from "@/components/ui/kpi";
import { fmtAmount } from "@/lib/money";

export function MonthlySnapshot({
  created,
  paid,
  outstanding,
  currency,
}: {
  created: number;
  paid: number;
  outstanding: number;
  currency: string;
}) {
  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-sm font-medium">This month</h2>
          <p className="text-xs text-muted-foreground">Quick numbers for the month</p>
        </div>
        <Link href="/app/invoices" className="text-sm text-primary flex items-center gap-1">
          View all <ArrowRight size={14} />
        </Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi label="Paid" value={fmtAmount(paid, currency)} />
        <Kpi label="Outstanding" value={fmtAmount(outstanding, currency)} />
        <Kpi label="New invoices" value={String(created)} />
      </div>
    </div>
  );
}
