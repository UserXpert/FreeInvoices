// app/app/invoices/[id]/page.tsx
"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useInvoice } from "hooks/useInvoice";
import { usePrintPreview } from "hooks/usePrintPreview";
import { useShare } from "hooks/useShare";

import InvoiceMiniPreview from "@/components/invoices/InvoiceMiniPreview";
import ActionBar from "@/components/invoices/ActionBar";
import ShareSheet from "@/components/invoices/ShareSheet";
import StatusSheet from "@/components/invoices/StatusSheet";
import MoreSheet from "@/components/invoices/MoreSheet";
import TemplatePicker from "@/components/invoices/TemplatePicker";

// include companyName so preview can render brand heading
function parseBrand(input: unknown): {
  logoDataUrl?: string;
  signatureDataUrl?: string;
  companyName?: string;
} {
  if (!input) return {};
  if (typeof input === "string") {
    try {
      return JSON.parse(input) || {};
    } catch {
      return {};
    }
  }
  if (typeof input === "object") return input as any;
  return {};
}

function statusClass(s: string) {
  const v = s.toLowerCase();
  const map: Record<string, string> = {
    draft: "bg-neutral-100 text-neutral-700",
    sent: "bg-blue-100 text-blue-700",
    paid: "bg-green-100 text-green-700",
    overdue: "bg-red-100 text-red-700",
    partial: "bg-amber-100 text-amber-700",
  };
  return map[v] || "bg-neutral-100 text-neutral-700";
}
function pretty(s: string) {
  const v = s.toLowerCase();
  return v.charAt(0).toUpperCase() + v.slice(1);
}

export default function InvoiceDetailsPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { invoice, setInvoice, totals, loading, err, patch } = useInvoice(params.id);

  // Initialize without filename, pass it at click time
  const { previewRef, printOrDownload, downloadPDF } = usePrintPreview();

  const [shareOpen, setShareOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);

  const { share } = useShare(async () => {
    if (invoice && String(invoice.status || "").toLowerCase() !== "sent") {
      const updated = await patch({ status: "sent" });
      setInvoice(updated);
    }
  });

  if (loading) return <div className="p-4 text-sm text-gray-500">Loading...</div>;
  if (err) return <div className="p-4 text-sm text-red-600">{err}</div>;
  if (!invoice) return <div className="p-4 text-sm">Not found</div>;

  const brand = parseBrand(invoice.brandOptions);
  const grand = Number((totals as any)?.grandTotal || 0);
  const s = String(invoice.status || "").toLowerCase();

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: invoice.currency,
    }).format(n || 0);

  return (
    <div className="relative min-h-dvh bg-neutral-50">
      <main className="mx-auto max-w-screen-sm px-3 pb-24">
        <section className="mt-3 rounded-2xl bg-white p-3">
          <div className="rounded-xl border bg-neutral-50 p-3">
            <div
              ref={previewRef}
              className="aspect-[3/4] w-full rounded-lg bg-white border overflow-hidden"
            >
              <InvoiceMiniPreview invoice={invoice} total={grand} brand={brand} />
            </div>
          </div>

          <div className="mt-4 flex items-start justify-between gap-3">
            <div>
              <div className="text-xl font-bold leading-none">{fmt(grand)}</div>
              <div className="mt-1 text-sm text-neutral-600">
                {invoice.client?.name || "Unknown Client"}
              </div>
              <div className="text-xs text-neutral-500">
                Due on {invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : "N A"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStatusOpen(true)}
              className={`px-3 py-1 text-xs rounded-full ${statusClass(s)}`}
            >
              {pretty(s)}
            </button>
          </div>

          <ActionBar
            onShare={() => {
              const url = `${location.origin}/app/invoices/${invoice.id}`;
              share(
                url,
                `Invoice ${invoice.number}`,
                `Please view your invoice, ${invoice.client?.name || "client"}.`,
                () => setShareOpen(true)
              );
            }}
            onDownload={() => downloadPDF(`${invoice.number}.pdf`)} // pass filename here
            onEdit={() => router.push(`/app/invoices/${invoice.id}/edit`)}
            onMore={() => setMoreOpen(true)}
          />
        </section>
      </main>

      <StatusSheet
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        value={s}
        saving={false}
        onSelect={async (next) => {
          const updated = await patch({ status: next });
          setInvoice(updated);
          setStatusOpen(false);
        }}
      />

      <ShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={`${location.origin}/app/invoices/${invoice.id}`}
        number={invoice.number}
        clientName={invoice.client?.name || "client"}
      />

      <MoreSheet
        open={moreOpen}
        onClose={() => setMoreOpen(false)}
        onTemplates={() => {
          setMoreOpen(false);
          setTemplatesOpen(true);
        }}
        onPrint={() => {
          setMoreOpen(false);
          printOrDownload("print");
        }}
        onDuplicate={async () => {
          setMoreOpen(false);
          const body = {
            number: `${invoice.number}-COPY`,
            status: "draft",
            currency: invoice.currency,
            clientId: invoice.clientId ?? null,
            issueDate: new Date().toISOString().slice(0, 10),
            dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
            notes: invoice.notes ?? null,
            terms: invoice.terms ?? null,
            totals,
            items: (invoice.items || []).map((it) => ({
              name: it.name,
              description: it.description || "",
              qty: Number(it.qty || 0),
              unitPrice: Number(it.unitPrice || 0),
              discount: Number(it.discount || 0),
              taxRate: 0,
              lineTotal: Math.max(
                0,
                Number(it.qty || 0) * Number(it.unitPrice || 0) - Number(it.discount || 0)
              ),
            })),
            brandOptions: invoice.brandOptions || {},
            templateId: invoice.templateId || "clean",
          };
          const r = await fetch("/api/invoices", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          if (!r.ok) return alert("Duplicate failed");
          const { data } = await r.json();
          router.replace(`/app/invoices/${data.id}`);
        }}
        onDelete={async () => {
          setMoreOpen(false);
          if (!confirm("Delete this invoice")) return;
          const r = await fetch(`/api/invoices/${invoice.id}`, { method: "DELETE" });
          if (!r.ok) return alert("Delete failed");
          router.replace("/app/invoices");
        }}
      />

      <TemplatePicker
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        current={invoice.templateId || "clean"}
        onSelect={async (slug) => {
          const updated = await fetch(`/api/invoices/${invoice.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ templateId: slug }),
          });
          if (!updated.ok) return alert("Could not apply template");
          const { data } = await updated.json();
          setInvoice(data);
          setTemplatesOpen(false);
        }}
      />
    </div>
  );
}
