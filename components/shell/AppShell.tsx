// components/shell/AppShell.tsx
"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "@/components/shell/Sidebar";
import { Menu, ArrowLeft } from "lucide-react";
import { usePathname } from "next/navigation";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const [invoiceTitle, setInvoiceTitle] = useState<string | null>(null);

  // Persist collapsed state for desktop
  useEffect(() => {
    const saved = localStorage.getItem("sidebar:collapsed");
    if (saved) setCollapsed(saved === "1");
  }, []);
  useEffect(() => {
    localStorage.setItem("sidebar:collapsed", collapsed ? "1" : "0");
  }, [collapsed]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close drawer with Esc
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Hide header on specific page
  const hideHeader = pathname === "/app/invoices/new";

  // Invoice title fetching
  useEffect(() => {
    async function fetchInvoiceTitle() {
      const match = pathname?.match(/^\/app\/invoices\/([^/]+)$/);
      if (match && match[1] !== "new") {
        try {
          const res = await fetch(`/api/invoices/${match[1]}`);
          const json = await res.json();
          if (res.ok && json?.data?.number) setInvoiceTitle(json.data.number);
          else setInvoiceTitle(null);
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
      {/* Desktop sidebar */}
      <aside className="hidden md:block border-r bg-white">
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((v) => !v)}
        />
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col">
        {!hideHeader && (
          <header className="flex items-center justify-between px-4 py-3 border-b bg-white">
            <div className="flex items-center gap-3">
              {/* Hamburger for mobile */}
              <button
                type="button"
                className="md:hidden p-2 rounded hover:bg-muted"
                aria-label="Open menu"
                onClick={() => setOpen(true)}
              >
                <Menu className="h-6 w-6" />
              </button>
              <span className="text-base font-semibold">
                {invoiceTitle ?? "Free Invoice Maker"}
              </span>
            </div>
            <div />
          </header>
        )}

        <main className="flex-1 p-3 md:p-6 bg-muted/50">{children}</main>
      </div>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 md:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute top-0 left-0 h-full w-72 bg-white shadow-xl transition-transform ${open ? "translate-x-0" : "-translate-x-full"}`}
          role="dialog"
          aria-modal="true"
        >
          <div className="p-2 border-b flex items-center">
            <button
              type="button"
              className="p-2 rounded-lg hover:bg-gray-100 active:scale-95 transition"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>

          <Sidebar onNavigate={() => setOpen(false)} />
        </div>
      </div>
    </div>
  );
}
