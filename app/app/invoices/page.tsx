// app/app/invoices/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { InvoicesTable } from "@/components/invoices/InvoicesTable";

export default async function InvoicesPage() {
  // Fetch on the server: fast, no client bundle cost
  const invoices = await prisma.invoice.findMany({
    include: { client: { select: { id: true, name: true } } },
    orderBy: [{ issueDate: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="grid gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold">Invoices</h1>
          <p className="text-sm text-muted-foreground">
            Browse, search and open an invoice.
          </p>
        </div>
        <Link
          href="/app/invoices/new"
          className="rounded bg-primary text-primary-foreground px-3 py-2 shrink-0"
        >
          New invoice
        </Link>
      </div>

      {/* Client component gets the data and handles search/filter UI */}
      <InvoicesTable rows={invoices as any} />
    </div>
  );
}
