"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DashboardWidgets } from "@/components/dashboard/DashboardWidgets";
import { PaidOutstandingChart, SeriesPoint } from "@/components/dashboard/PaidOutstandingChart";
import { RecentInvoices } from "@/components/dashboard/RecentInvoices";
import { InvoiceStatusSummary } from "@/components/dashboard/InvoiceStatusSummary";
import { parseTotals, mostCommonCurrency, Invoice } from "@/lib/invoices";
import { UpcomingDue } from "@/components/dashboard/UpcomingDue";

type Client = { id: string; name: string };
type Item = { id: string; name: string };

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function monthShort(d: Date) {
  return d.toLocaleString(undefined, { month: "short" }).toUpperCase();
}

export default function DashboardPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const [cRes, iRes, invRes] = await Promise.all([
          fetch("/api/clients", { cache: "no-store" }),
          fetch("/api/items", { cache: "no-store" }),
          fetch("/api/invoices", { cache: "no-store" }),
        ]);
        const [cJson, iJson, invJson] = await Promise.all([cRes.json(), iRes.json(), invRes.json()]);
        if (!alive) return;
        setClients(cJson.data || []);
        setItems(iJson.data || []);
        setInvoices(invJson.data || []);
      } finally {
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const currency = useMemo(() => mostCommonCurrency(invoices), [invoices]);

  const overall = useMemo(() => {
    let billed = 0, paid = 0, outstanding = 0;
    for (const inv of invoices) {
      const { grandTotal = 0 } = parseTotals(inv.totals);
      const amt = Number(grandTotal || 0);
      billed += amt;
      if (inv.status === "PAID") paid += amt;
      if (inv.status === "SENT" || inv.status === "DRAFT") outstanding += amt;
    }
    return { billed, paid, outstanding };
  }, [invoices]);

  const statusCounts = useMemo(() => {
    const c = { draft: 0, sent: 0, paid: 0, cancelled: 0 };
    for (const inv of invoices) {
      if (inv.status === "DRAFT") c.draft++;
      else if (inv.status === "SENT") c.sent++;
      else if (inv.status === "PAID") c.paid++;
      else if (inv.status === "CANCELLED") c.cancelled++;
    }
    return c;
  }, [invoices]);

  const series = useMemo<SeriesPoint[]>(() => {
    const now = new Date();
    const months: { key: string; label: string }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: monthKey(d), label: monthShort(d) });
    }
    const row: SeriesPoint[] = months.map((m) => ({ name: m.label, paid: 0, outstanding: 0 }));
    for (const inv of invoices) {
      const dt = inv.issueDate ? new Date(inv.issueDate) : null;
      if (!dt) continue;
      const idx = months.findIndex((m) => m.key === monthKey(dt));
      if (idx === -1) continue;
      const { grandTotal = 0 } = parseTotals(inv.totals);
      const amt = Number(grandTotal || 0);
      if (inv.status === "PAID") row[idx].paid += amt;
      if (inv.status === "SENT" || inv.status === "DRAFT") row[idx].outstanding += amt;
    }
    return row;
  }, [invoices]);

  const recent = useMemo(() => {
    const cp = [...invoices];
    cp.sort((a, b) => new Date(b.issueDate || 0).getTime() - new Date(a.issueDate || 0).getTime());
    return cp.slice(0, 6);
  }, [invoices]);

  const upcomingDue = useMemo(() => {
  const now = new Date();
  const in7 = new Date(now.getTime() + 7 * 86400000);
  return invoices
    .filter(i => (i.status === "SENT" || i.status === "DRAFT") && i.dueDate)
    .filter(i => {
      const d = new Date(i.dueDate as any);
      return d >= now && d <= in7;
    })
    .sort((a, b) => new Date(a.dueDate as any).getTime() - new Date(b.dueDate as any).getTime())
    .slice(0, 6);
}, [invoices]);


  return (
    <div className="grid gap-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of your business at a glance.</p>
        </div>
        <Link href="/app/invoices" className="rounded px-3 py-2 bg-primary text-primary-foreground">
          New invoice
        </Link>
      </div>

      <DashboardWidgets
        clientsCount={clients.length}
        itemsCount={items.length}
        invoicesCount={invoices.length}
        billedTotal={overall.billed}
        paidTotal={overall.paid}
        outstandingTotal={overall.outstanding}
        currency={currency}
      />

      {/* === New layout === */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left column: recent invoices */}
        <RecentInvoices invoices={recent} />

        {/* Right column: chart on top, status below */}
        <div className="grid gap-4">
          <PaidOutstandingChart data={series} currency={currency} />
          <InvoiceStatusSummary counts={statusCounts} />
        </div>
      </div>
    </div>
  );
}
