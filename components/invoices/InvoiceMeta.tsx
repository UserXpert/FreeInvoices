"use client";

import { useMemo } from "react";
import { CalendarDays, IndianRupee } from "lucide-react";

type Props = {
  number: string;
  issueDate: string;
  dueDate: string;
  status: "DRAFT" | "SENT" | "PAID" | "CANCELLED";
  currency: string;
  onChange: (patch: Partial<Props>) => void;
};

export default function InvoiceMeta({ number, issueDate, dueDate, status, currency, onChange }: Props) {
  const duePretty = useMemo(() => {
    try { return new Date(dueDate).toLocaleDateString(); } catch { return dueDate; }
  }, [dueDate]);

  return (
    <section className="bg-white rounded-xl shadow-sm p-3">
      <div className="flex items-center justify-between gap-3">
        <div className="text-left">
          <div className="text-base font-medium">{number || "INV-XXXX-0001"}</div>
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" />
            Due on {duePretty}
          </div>
        </div>

        {/* Currency select */}
        <div className="relative">
          <span className="absolute left-2 top-2.5 text-muted-foreground">
            <IndianRupee className="h-4 w-4" />
          </span>
          <select
            className="border rounded-lg pl-8 pr-2 py-2 text-sm"
            value={currency}
            onChange={(e) => onChange({ currency: e.target.value })}
            aria-label="Currency"
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
      </div>
    </section>
  );
}
