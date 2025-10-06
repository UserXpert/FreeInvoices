// components/shell/AppShell.tsx
"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "@/components/shell/Sidebar";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const [invoiceTitle, setInvoiceTitle] = useState<string | null>(null);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Pages where the global header should be hidden
  const hideHeader = pathname === "/app/invoices/new";

  // Detect if we are on invoice details page and fetch invoice number
  useEffect(() => {
    async function fetchInvoiceTitle() {
      const match = pathname?.match(/^\/app\/invoices\/([^/]+)$/);
      if (match && match[1] !== "new") {
        try {
          const res = await fetch(`/api/invoices/${match[1]}`);
          const json = await res.json();
          if (res.ok && json?.data?.number) {
            setInvoiceTitle(json.data.number);
          } else {
            setInvoiceTitle(null);
          }
        } catch {
          setInvoiceTitle(null);
        }
      } else {
        setInvoiceTitle(null);
      }
    }
    fetchInvoiceTitle();
  }, [pathname]);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar on desktop */}
      <aside className="hidden md:block w-56 border-r bg-white">
        <Sidebar />
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col">
        {/* Top bar (hide on some pages) */}
        {!hideHeader && (
          <header className="flex items-center justify-between px-4 py-3 border-b bg-white">
            <div className="flex items-center gap-3">
              {/* Hamburger on mobile */}
              <button
                type="button"
                className="md:hidden p-2 rounded hover:bg-muted"
                aria-label="Open menu"
                onClick={() => setOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </button>

              {/* Show invoice number if details page, else default app name */}
              <span className="text-base font-semibold">
                {invoiceTitle ?? "Smart Invoice Maker"}
              </span>
            </div>
            <div />
          </header>
        )}

        {/* Page content */}
        <main className="flex-1 p-3 md:p-6 bg-muted/50">{children}</main>
      </div>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${
          open ? "" : "pointer-events-none"
        }`}
        aria-hidden={!open}
      >
        {/* Overlay */}
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity ${
            open ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpen(false)}
        />

        {/* Panel */}
        <div
          className={`absolute top-0 left-0 h-full w-72 bg-white shadow-xl transition-transform ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="p-2 border-b flex justify-end">
            <button
              type="button"
              className="px-2 py-1 text-sm rounded hover:bg-muted"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              Close
            </button>
          </div>
          <div onClick={() => setOpen(false)}>
            <Sidebar />
          </div>
        </div>
      </div>
    </div>
  );
}
