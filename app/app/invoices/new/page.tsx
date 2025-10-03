"use client";

import useSWR from "swr";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Trash2 } from "lucide-react";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function InvoicesPage() {
  const { data, mutate } = useSWR("/api/invoices", fetcher);
  const invoices = data?.data || [];
  const router = useRouter();

  async function handleDelete(id: string) {
    const ok = window.confirm("Delete this invoice? This cannot be undone.");
    if (!ok) return;

    const res = await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    if (res.ok) {
      mutate(); // refresh list
    } else {
      alert("Failed to delete invoice");
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-semibold">Invoices</h1>
          <p className="text-sm text-muted-foreground">
            Browse, open, or delete invoices.
          </p>
        </div>
        <Link
          href="/app/invoices/new"
          className="px-4 py-2 rounded bg-primary text-primary-foreground"
        >
          New Invoice
        </Link>
      </div>

      <table className="w-full border rounded-lg">
        <thead className="bg-muted/40 text-sm">
          <tr>
            <th className="text-left p-2">Number</th>
            <th className="text-left p-2">Client</th>
            <th className="text-left p-2">Status</th>
            <th className="text-left p-2">Issue date</th>
            <th className="text-left p-2">Due date</th>
            <th className="text-left p-2">Currency</th>
            <th className="text-left p-2">Amount</th>
            <th className="text-right p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {invoices.length === 0 ? (
            <tr>
              <td colSpan={8} className="p-4 text-center text-sm text-muted-foreground">
                No invoices yet
              </td>
            </tr>
          ) : (
            invoices.map((inv: any) => (
              <tr
                key={inv.id}
                className="border-t hover:bg-muted/40 cursor-pointer"
                onClick={() => router.push(`/app/invoices/${inv.id}`)}
              >
                <td className="p-2">{inv.number}</td>
                <td className="p-2">{inv.client?.name ?? "N A"}</td>
                <td className="p-2">{inv.status}</td>
                <td className="p-2">
                  {inv.issueDate ? new Date(inv.issueDate).toLocaleDateString() : "-"}
                </td>
                <td className="p-2">
                  {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "-"}
                </td>
                <td className="p-2">{inv.currency}</td>
                <td className="p-2 font-medium">
                  {inv.totals?.grandTotal
                    ? `${inv.currency} ${inv.totals.grandTotal}`
                    : "—"}
                </td>
                <td
                  className="p-2 text-right"
                  onClick={(e) => e.stopPropagation()} // stop row navigation
                >
                  <button
                    onClick={() => handleDelete(inv.id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
