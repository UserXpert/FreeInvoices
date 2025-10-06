// app/app/dashboard.page.tsx
"use client";

import { useState, useMemo, useEffect } from "react";
import { Plus, Filter } from "lucide-react";
import Link from "next/link";
import { parseTotals, Invoice } from "@/lib/invoices";

const FILTERS = ["All", "Draft", "Sent", "Paid"];
const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
  { value: "partial", label: "Partial" },
];

export default function DashboardPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [sheetFor, setSheetFor] = useState<Invoice | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/invoices", { cache: "no-store" });
      const json = await res.json();
      setInvoices(json.data || []);
    })();
  }, []);

  const totals = useMemo(() => {
    let unpaid = 0, paid = 0;
    for (const inv of invoices) {
      const { grandTotal = 0 } = parseTotals(inv.totals);
      const amt = Number(grandTotal || 0);
      const s = String(inv.status || "").toLowerCase();

      if (s === "paid") {
        paid += amt;
      } else if (s === "sent" || s === "overdue" || s === "partial" || s === "draft") {
        unpaid += amt;
      }
    }
    return { unpaid, paid };
  }, [invoices]);

  const filteredInvoices = invoices.filter((inv) => {
    const s = String(inv.status || "").toLowerCase();
    if (activeFilter === "All") return true;
    if (activeFilter === "Draft") return s === "draft";
    if (activeFilter === "Sent") return s === "sent";
    if (activeFilter === "Paid") return s === "paid";
    return true;
  });

  async function updateStatus(inv: Invoice, nextStatus: string) {
    setSaving(true);
    const prev = invoices;
    const optimistic = invoices.map(i =>
      i.id === inv.id ? { ...i, status: nextStatus } : i
    );
    setInvoices(optimistic);

    try {
      const res = await fetch(`/api/invoices/${inv.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { data } = await res.json();
      setInvoices(curr => curr.map(i => (i.id === data.id ? data : i)));
      setSheetFor(null);
    } catch (e) {
      setInvoices(prev);
      alert("Could not update status");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative min-h-screen pb-20">
      {/* Top KPIs */}
      <div className="grid grid-cols-2 gap-3 p-3">
        <KpiCard label="Total Unpaid" value={totals.unpaid} />
        <KpiCard label="Total Paid" value={totals.paid} tone="success" />
      </div>

      {/* Filters */}
      <div className="flex gap-2 px-3 overflow-x-auto pb-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-4 py-1 rounded-full text-xs ${
              activeFilter === f ? "bg-blue-600 text-white" : "bg-white"
            }`}
          >
            {f}
          </button>
        ))}
        <button className="ml-auto p-2 rounded bg-white" aria-label="Filter">
          <Filter className="h-4 w-4" />
        </button>
      </div>

      {/* Invoice list */}
      <div className="p-3 space-y-3">
        {filteredInvoices.map((inv) => {
          const totalsObj = parseTotals(inv.totals);
          const amount = Number(totalsObj.grandTotal || 0);

          return (
            <Link
              key={inv.id}
              href={`/app/invoices/${inv.id}`}
              className="block bg-white rounded-xl p-3"
            >
              <div className="flex justify-between items-center">
                <div className="text-sm font-medium">{inv.number}</div>

                {/* Status pill button, stops card navigation */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSheetFor(inv);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      setSheetFor(inv);
                    }
                  }}
                  className={`px-2 py-0.5 text-xs rounded-full ${statusClasses(inv.status)}`}
                  aria-haspopup="dialog"
                  aria-expanded={sheetFor?.id === inv.id}
                  aria-label="Change status"
                  title="Change status"
                >
                  {prettyStatus(inv.status)}
                </button>
              </div>

              <div className="flex justify-between items-center mt-1">
                <div className="text-xs text-gray-500">
                  {inv.client?.name || "Unknown"}
                </div>
                <div className="text-sm font-semibold">
                  ₹{amount.toLocaleString()}
                </div>
              </div>
              <div className="text-[11px] text-gray-400">
                Due {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "N/A"}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Bottom Sheet for status change */}
      <BottomSheet
        open={!!sheetFor}
        onClose={() => setSheetFor(null)}
        title="Change status"
      >
        <div className="grid gap-2">
          {STATUS_OPTIONS.map(opt => {
            const active = String(sheetFor?.status || "").toLowerCase() === opt.value;
            return (
              <button
                key={opt.value}
                disabled={saving || !sheetFor}
                onClick={() => sheetFor && updateStatus(sheetFor, opt.value)}
                className={`w-full text-left px-4 py-3 rounded-lg border ${
                  active ? "bg-blue-50 border-blue-200" : "bg-white"
                } disabled:opacity-50`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* Floating Action Button: open NEW invoice form */}
      <Link
        href="/app/invoices/new"
        className="fixed bottom-20 right-4 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg"
        aria-label="Create invoice"
        title="Create invoice"
      >
        <Plus className="h-6 w-6" />
      </Link>
    </div>
  );
}

function KpiCard({ label, value, tone }: { label: string; value: number; tone?: "danger" | "success" }) {
  const toneClass =
    tone === "danger" ? "text-red-600" : tone === "success" ? "text-green-600" : "";
  return (
    <div className="rounded-xl bg-white p-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div className={`text-lg font-semibold ${toneClass}`}>
        ₹{Number(value || 0).toLocaleString()}
      </div>
    </div>
  );
}

function NavItem({ label, href }: { label: string; href: string }) {
  return (
    <Link href={href} className="flex flex-col items-center text-xs text-gray-600">
      {label}
    </Link>
  );
}

function prettyStatus(status: string) {
  const s = String(status || "").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function statusClasses(status: string) {
  const s = String(status || "").toLowerCase();
  const map: Record<string, string> = {
    draft: "bg-gray-100 text-gray-700",
    sent: "bg-blue-100 text-blue-700",
    paid: "bg-green-100 text-green-700",
    overdue: "bg-red-100 text-red-700",
    partial: "bg-amber-100 text-amber-700",
  };
  return map[s] || "bg-gray-100 text-gray-700";
}

/** Minimal bottom sheet */
function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50">
      {/* Backdrop */}
      <button aria-label="Close" className="absolute inset-0 bg-black/40" onClick={onClose} />
      {/* Sheet */}
      <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white p-4 shadow-2xl">
        <div className="mx-auto h-1 w-10 rounded bg-gray-300 mb-3" />
        {title && <div className="text-sm font-medium mb-2">{title}</div>}
        {children}
        <div className="mt-3">
          <button onClick={onClose} className="w-full rounded-lg border px-4 py-2 text-sm">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
