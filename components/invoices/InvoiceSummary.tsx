"use client";

import { Percent, Package } from "lucide-react";
import { useCallback } from "react";

type Props = {
  lineTaxes: number;
  invoiceDiscount: number;
  invoiceTax: number;
  grandTotal: number;
  currency: string;
  subtotal?: number;     // optional, if you want to show it too
  shipping?: number;     // optional, default 0
};

export default function InvoiceSummary({
  lineTaxes,
  invoiceDiscount,
  invoiceTax,
  grandTotal,
  currency,
  subtotal,
  shipping = 0,
}: Props) {
  const fmt = useCallback((n: number) => {
    try { return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n || 0); }
    catch { return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(n || 0); }
  }, [currency]);

  return (
    <section className="bg-white rounded-xl shadow-sm p-3 space-y-2">
      {typeof subtotal === "number" && (
        <Row icon={<Percent className="h-5 w-5" />} label="Subtotal" value={fmt(subtotal)} />
      )}
      {invoiceDiscount ? (
        <Row icon={<Percent className="h-5 w-5" />} label="Invoice Discount" value={`- ${fmt(invoiceDiscount)}`} />
      ) : null}
      {invoiceTax ? (
        <Row icon={<Percent className="h-5 w-5" />} label="Invoice Tax" value={fmt(invoiceTax)} />
      ) : null}
      <Row icon={<Percent className="h-5 w-5" />} label="Taxes" value={fmt(lineTaxes)} />
      {shipping ? <Row icon={<Package className="h-5 w-5" />} label="Shipping" value={fmt(shipping)} /> : null}

      <div className="bg-blue-950 text-white px-4 py-3 flex items-center justify-between rounded-xl">
        <span className="font-medium">Total</span>
        <span className="font-semibold">{fmt(grandTotal)}</span>
      </div>
    </section>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-1">
      <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center shrink-0">{icon}</div>
      <div className="flex-1 text-sm">{label}</div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}
