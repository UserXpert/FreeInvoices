"use client";

import { fmtAmount } from "@/lib/money";

type Row = { label: string; amount: number };

export function AgingReceivables({
  rows,
  currency,
}: {
  rows: Row[];
  currency: string;
}) {
  const grand = rows.reduce((a, r) => a + r.amount, 0);
  return (
    <div className="border rounded-lg p-4">
      <div className="mb-3">
        <h2 className="text-sm font-medium">Aging receivables</h2>
        <p className="text-xs text-muted-foreground">Outstanding by bucket</p>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing outstanding.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => {
            const pct = grand > 0 ? Math.round((r.amount / grand) * 100) : 0;
            return (
              <div key={r.label}>
                <div className="flex items-center justify-between text-sm">
                  <div className="text-muted-foreground">{r.label}</div>
                  <div className="font-medium">{fmtAmount(r.amount, currency)}</div>
                </div>
                <div className="h-2 rounded bg-muted overflow-hidden mt-1">
                  <div
                    className="h-2 bg-primary"
                    style={{ width: `${pct}%` }}
                    aria-label={`${r.label} ${pct}%`}
                  />
                </div>
              </div>
            );
          })}
          <div className="flex items-center justify-between text-xs pt-1">
            <div className="text-muted-foreground">Total outstanding</div>
            <div className="font-medium">{fmtAmount(grand, currency)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
