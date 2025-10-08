"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as RTooltip,
} from "recharts";
import { parseTotals, type Invoice } from "@/lib/invoices";

function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-2xl border bg-white shadow-sm ${className}`}>{children}</div>;
}
function CardHeader({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`px-5 pt-5 ${className}`}>{children}</div>;
}
function CardTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-base font-semibold tracking-tight">{children}</h3>;
}
function CardContent({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`px-5 pb-5 ${className}`}>{children}</div>;
}

// updated colors inspired by attached palette
const COLORS = ["#0b5d3b", "#19a463", "#c8f5df", "#e5e7eb"];

function formatMoney(n: number, currency = "INR") {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  } catch {
    return `${n.toFixed(0)} ${currency}`;
  }
}

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function monthLabel(d: Date) {
  return d.toLocaleDateString(undefined, { month: "short" });
}
function getLastNMonthStarts(n: number, from = new Date()) {
  const list: Date[] = [];
  const base = new Date(from.getFullYear(), from.getMonth(), 1);
  for (let i = n - 1; i >= 0; i--) {
    list.push(new Date(base.getFullYear(), base.getMonth() - i, 1));
  }
  return list;
}

export default function StatsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/invoices", { cache: "no-store" });
        if (!res.ok) throw new Error(`Failed to load invoices, ${res.status}`);
        const json = await res.json();
        setInvoices(json.data || []);
      } catch (e: any) {
        setError(e.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const baseCurrency = invoices[0]?.currency || "INR";

  const computed = useMemo(() => {
    let paid = 0, outstanding = 0;
    const byMonth: Record<string, { paid: number; outstanding: number; count: number; label: string }> = {};

    for (const d of getLastNMonthStarts(4)) {
      byMonth[monthKey(d)] = { paid: 0, outstanding: 0, count: 0, label: monthLabel(d) };
    }

    for (const inv of invoices) {
      const { grandTotal = 0 } = parseTotals(inv.totals);
      const amt = Number(grandTotal || 0);
      const s = String(inv.status || "").toLowerCase();
      const created = inv.createdAt ? new Date(inv.createdAt as any) : new Date();
      const key = monthKey(created);
      const label = monthLabel(created);
      if (!byMonth[key]) byMonth[key] = { paid: 0, outstanding: 0, count: 0, label };

      if (s === "paid") {
        paid += amt;
        byMonth[key].paid += amt;
      } else if (s === "sent" || s === "overdue" || s === "partial" || s === "draft") {
        outstanding += amt;
        byMonth[key].outstanding += amt;
      }
      byMonth[key].count += 1;
    }

    const last4 = getLastNMonthStarts(4).map(d => byMonth[monthKey(d)]);

    const counts = {
      sent: invoices.filter(i => i.status?.toLowerCase() === "sent").length,
      draft: invoices.filter(i => i.status?.toLowerCase() === "draft").length,
      paid: invoices.filter(i => i.status?.toLowerCase() === "paid").length,
      all: invoices.length,
    };

    return { paid, outstanding, last4, counts };
  }, [invoices]);

  const donutData = useMemo(() => {
    return [
      { name: "Sent", value: computed.counts.sent },
      { name: "Draft", value: computed.counts.draft },
      { name: "Paid", value: computed.counts.paid },
      { name: "All", value: computed.counts.all },
    ];
  }, [computed]);

  return (
    <div className="p-4 md:p-6 bg-[#f6f8f9]">
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Statistic</CardTitle>
              <span className="text-sm text-slate-500">This Month</span>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-64"><SkeletonChart /></div>
            ) : error ? (
              <div className="text-sm text-red-600">{error}</div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-center">
                <div className="relative mx-auto h-56 w-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={donutData} dataKey="value" nameKey="name" innerRadius={70} outerRadius={90} paddingAngle={2}>
                        {donutData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <div className="text-xs text-slate-500">Total Invoices</div>
                    <div className="text-2xl font-bold">{computed.counts.all}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  {donutData.map((s, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                      <div className="flex items-center gap-3">
                        <span className="inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-sm">{s.name}</span>
                      </div>
                      <span className="text-sm font-medium">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cashflow</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="h-72"><SkeletonChart /></div>
            ) : error ? (
              <div className="text-sm text-red-600">{error}</div>
            ) : (
              <>
                <div className="mb-3 text-3xl font-bold">{formatMoney((computed.last4.reduce((s, p) => s + (p?.paid || 0), 0) || 0), baseCurrency)}</div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={computed.last4}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="label" />
                      <YAxis />
                      <RTooltip formatter={(v: any) => formatMoney(Number(v), baseCurrency)} />
                      <Bar dataKey="paid" fill={COLORS[0]} radius={[8, 8, 0, 0]} name="Paid" />
                      <Bar dataKey="outstanding" fill={COLORS[1]} radius={[8, 8, 0, 0]} name="Outstanding" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SkeletonChart() { return (<div className="h-full w-full animate-pulse rounded-md bg-gray-100 flex items-center justify-center text-sm text-slate-500"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading</div>); }