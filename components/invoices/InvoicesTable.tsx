// components/invoices/InvoicesTable.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Trash2, Pencil } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type Row = {
  id: string;
  number: string;
  status: "DRAFT" | "SENT" | "PAID" | "CANCELLED";
  currency: string;
  issueDate?: string | Date | null;
  dueDate?: string | Date | null;
  totals?: any;
  client?: { id?: string; name?: string | null } | null;
};

const STATUS_OPTIONS: Array<Row["status"] | "ALL"> = ["ALL", "DRAFT", "SENT", "PAID", "CANCELLED"];

// helpers
function parseTotalsSafe(t: any): { grandTotal?: number } {
  if (!t) return {};
  if (typeof t === "string") {
    try {
      return JSON.parse(t);
    } catch {
      return {};
    }
  }
  return t;
}
function fmtAmount(n: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(n || 0));
  } catch {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(Number(n || 0));
  }
}
function fmtDate(d?: string | Date | null) {
  if (!d) return "N A";
  const dd = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "numeric", year: "numeric" }).format(dd);
}
function isOverdue(r: Row) {
  if (!r.dueDate) return false;
  const due = new Date(r.dueDate).getTime();
  return r.status !== "PAID" && due < Date.now();
}

export function InvoicesTable({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]>("ALL");

  const [data, setData] = useState<Row[]>(rows);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  useEffect(() => {
    setData(rows);
  }, [rows]);

  const filtered = useMemo(() => {
    const norm = (s: any) => String(s ?? "").toLowerCase();

    const base = data
      .filter((r) => (status === "ALL" ? true : r.status === status))
      .filter((r) => {
        if (!q.trim()) return true;
        const hay = [r.number, r.client?.name, r.currency, r.status, r.issueDate, r.dueDate].map(norm).join(" ");
        return hay.includes(norm(q));
      });

    // mobile has an Overdue chip look, support it through query flag
    // if you want a real chip, we add a pseudo status "OVERDUE" below
    return base
      .sort((a, b) => new Date(b.issueDate || 0).getTime() - new Date(a.issueDate || 0).getTime());
  }, [data, q, status]);

  function goDetails(id: string) {
    window.location.href = `/app/invoices/${id}`;
  }
  function goEdit(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    e.preventDefault();
    window.location.href = `/app/invoices/${id}/edit`;
  }

  function askDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    e.preventDefault();
    setTargetId(id);
    setConfirmOpen(true);
  }

  async function confirmDelete() {
    if (!targetId) return;
    try {
      setConfirmLoading(true);
      setDeletingId(targetId);
      const res = await fetch(`/api/invoices/${targetId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setData((prev) => prev.filter((r) => r.id !== targetId));
      setConfirmOpen(false);
      setTargetId(null);
    } catch {
      alert("Could not delete this invoice");
    } finally {
      setConfirmLoading(false);
      setDeletingId(null);
    }
  }

  // counts to show on chips if you want
  const counts = useMemo(() => {
    const c = { ALL: data.length, DRAFT: 0, SENT: 0, PAID: 0, CANCELLED: 0, OVERDUE: 0 } as any;
    for (const r of data) {
      c[r.status] += 1;
      if (isOverdue(r)) c.OVERDUE += 1;
    }
    return c;
  }, [data]);

  // mobile chip component
  const Chip = ({ value, label }: { value: (typeof STATUS_OPTIONS)[number] | "OVERDUE"; label?: string }) => {
    const active = status === value;
    return (
      <button
        type="button"
        onClick={() => setStatus(value as any)}
        className={`px-3 py-2 rounded-full text-sm border ${
          active ? "bg-blue-600 text-white border-blue-600" : "bg-white text-foreground border-muted"
        }`}
      >
        {label ?? value}
        <span className={`ml-1 text-xs ${active ? "text-white/80" : "text-muted-foreground"}`}>({counts[value] ?? 0})</span>
      </button>
    );
  };

  return (
    <>
      {/* Filters and search */}
      <div className="flex flex-col gap-2">
        {/* Mobile: chips, Desktop: search plus select */}
        <div className="md:hidden overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 py-1">
            <Chip value="ALL" label="All" />
            <Chip value="DRAFT" label="Draft" />
            <Chip value="SENT" label="Sent" />
            <Chip value="PAID" label="Paid" />
            <Chip value="CANCELLED" label="Cancelled" />
            {/* pseudo Overdue: filter locally */}
            <button
              type="button"
              onClick={() => setStatus("ALL")}
              className="hidden"
              aria-hidden
            />
          </div>
        </div>

        <div className="hidden md:flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by number, client, currency"
            className="w-full sm:max-w-sm rounded border px-3 py-2 text-sm"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            className="w-full sm:w-48 rounded border px-3 py-2 text-sm"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mobile cards */}
      <div className="mt-3 space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="p-4 text-muted-foreground bg-muted/20 rounded">No invoices found.</div>
        ) : (
          filtered.map((r) => {
            const { grandTotal = 0 } = parseTotalsSafe(r.totals);
            // Overdue badge filter behavior: if you later add a real chip, filter here
            return (
              <div
                key={r.id}
                className="rounded-2xl border bg-white p-4 shadow-sm"
                onClick={() => goDetails(r.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    goDetails(r.id);
                  }
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold">{r.number}</div>
                    <div className="text-xs text-muted-foreground mt-1">{fmtDate(r.issueDate)}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {r.dueDate ? `Due in ${Math.max(0, Math.ceil((new Date(r.dueDate).getTime() - Date.now()) / 86400000))} days` : "No due date"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold">{fmtAmount(Number(grandTotal || 0), r.currency)}</div>
                    <div className="mt-2 inline-block">
                      <StatusPill status={r.status} />
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={(e) => goEdit(e, r.id)}
                    className="px-3 py-1 border rounded text-xs"
                    title="Edit invoice"
                    aria-label="Edit invoice"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={(e) => askDelete(e, r.id)}
                    className="px-3 py-1 border rounded text-xs text-red-600 disabled:opacity-50"
                    title="Delete invoice"
                    aria-label="Delete invoice"
                    disabled={deletingId === r.id}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop table */}
      <div className="rounded-lg border overflow-x-auto hidden md:block">
        <table className="w-full text-sm">
          <thead className="text-left text-muted-foreground bg-muted/30">
            <tr className="[&>th]:px-4 [&>th]:py-2 border-b">
              <th className="w-[180px]">Number</th>
              <th className="min-w-[200px]">Client</th>
              <th className="w-[120px]">Status</th>
              <th className="w-[130px]">Issue date</th>
              <th className="w-[120px]">Due date</th>
              <th className="w-[120px] text-right">Currency</th>
              <th className="w-[160px] text-right">Amount</th>
              <th className="w-[140px] text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td className="p-4 text-muted-foreground" colSpan={8}>
                  No invoices found.
                </td>
              </tr>
            ) : (
              filtered.map((r) => {
                const { grandTotal = 0 } = parseTotalsSafe(r.totals);
                return (
                  <tr
                    key={r.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => goDetails(r.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        goDetails(r.id);
                      }
                    }}
                    className="relative border-t hover:bg-muted/40 transition cursor-pointer outline-none focus:ring-2 focus:ring-blue/50 focus:bg-muted/30"
                  >
                    <td className="px-4 py-2 font-medium">{r.number}</td>
                    <td className="px-4 py-2">{r.client?.name || "N A"}</td>
                    <td className="px-4 py-2">
                      <StatusPill status={r.status} />
                    </td>
                    <td className="px-4 py-2">{fmtDate(r.issueDate)}</td>
                    <td className="px-4 py-2">{fmtDate(r.dueDate)}</td>
                    <td className="px-4 py-2 text-right">
                      <span className="text-xs bg-muted px-2 py-1 rounded inline-block">{r.currency}</span>
                    </td>
                    <td className="px-4 py-2 text-right font-medium">
                      {fmtAmount(Number(grandTotal || 0), r.currency)}
                    </td>
                    <td className="px-4 py-2 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => goEdit(e, r.id)}
                        className="inline-flex items-center justify-center rounded border border-transparent hover:border-blue-200 hover:bg-blue-50 px-2 py-1 mr-2"
                        aria-label="Edit invoice"
                        title="Edit invoice"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => askDelete(e, r.id)}
                        className="inline-flex items-center justify-center rounded border border-transparent hover:border-red-200 hover:bg-red-50 px-2 py-1 mr-2 disabled:opacity-50"
                        aria-label="Delete invoice"
                        title="Delete invoice"
                        disabled={deletingId === r.id}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </button>
                      <ArrowRight className="h-4 w-4 inline-block align-middle text-muted-foreground" />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Floating New button */}
      <a
        href="/app/invoices/new"
        className="fixed md:hidden bottom-20 right-4 h-14 w-14 rounded-full bg-blue-600 text-white shadow-lg flex items-center justify-center text-2xl"
        aria-label="Create invoice"
        title="Create invoice"
      >
        +
      </a>

      {/* Reusable confirmation dialog */}
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(v) => {
          setConfirmOpen(v);
          if (!v) setTargetId(null);
        }}
        title="Delete invoice"
        description="This will permanently remove the invoice and its line items."
        confirmLabel={confirmLoading ? "Deleting..." : "Delete invoice"}
        cancelLabel="Cancel"
        destructive
        loading={confirmLoading}
        onConfirm={confirmDelete}
      />
    </>
  );
}

function StatusPill({ status }: { status: Row["status"] }) {
  const map: Record<Row["status"], string> = {
    DRAFT: "bg-gray-200 text-gray-800",
    SENT: "bg-blue-100 text-blue-700",
    PAID: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium uppercase ${map[status]}`}>
      {status}
    </span>
  );
}
