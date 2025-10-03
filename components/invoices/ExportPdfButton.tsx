"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";

export function ExportPdfButton({ invoiceId, number }: { invoiceId: string; number: string }) {
  const [loading, setLoading] = useState(false);

  const onExport = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/invoices/${encodeURIComponent(invoiceId)}/pdf`, { method: "POST" });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${number || "invoice"}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Could not export PDF");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={onExport}
      className="inline-flex items-center gap-2 rounded bg-primary text-primary-foreground px-3 py-2 disabled:opacity-60"
      disabled={loading}
      aria-label="Export PDF"
      type="button"
    >
      <FileDown size={16} />
      {loading ? "Exporting..." : "Export PDF"}
    </button>
  );
}
