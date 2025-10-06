"use client";

import { useState, useMemo } from "react";
import { Users, PlusCircle } from "lucide-react";
import QuickAddClient from "@/components/clients/QuickAddClient";

type Client = { id: string; name: string; email?: string | null };
type Props = {
  clients: Client[];
  value?: string | null;
  onChange: (clientId: string | null) => void;
  defaultCurrency?: string;
  onClientCreated?: (client: Client) => void; // parent can update its state too
};

export default function ClientCard({
  clients,
  value,
  onChange,
  defaultCurrency = "INR",
  onClientCreated,
}: Props) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [q, setQ] = useState("");

  const selected = value ? clients.find((c) => c.id === value) : undefined;
  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return clients;
    return clients.filter(
      (c) =>
        c.name.toLowerCase().includes(n) ||
        (c.email?.toLowerCase().includes(n) ?? false)
    );
  }, [clients, q]);

  return (
    <section className="bg-white rounded-xl shadow-sm p-3">
      <div className="flex items-center gap-3 mb-3">
        <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center">
          <Users className="h-5 w-5" />
        </div>
        <div className="text-sm font-medium">Client</div>
      </div>

      {/* Trigger, looks like an input */}
      <button
        type="button"
        className="w-full text-left border rounded-lg px-3 py-2 text-sm bg-white flex items-center justify-between"
        onClick={() => setPickerOpen(true)}
      >
        <span className={`truncate ${selected ? "text-gray-900" : "text-gray-500"}`}>
          {selected ? selected.name : "[ Select Client ]"}
        </span>
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
          <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      </button>

      {/* Client picker in a simple panel styled inside the page, still feels native */}
      {pickerOpen ? (
        <div className="mt-3 rounded-xl border p-3 bg-white">
          <div className="mb-2 flex gap-2">
            <input
              type="text"
              className="w-full border rounded-lg px-3 py-2 text-sm"
              placeholder="Search clients"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              autoFocus
            />
            <button
              type="button"
              className="px-3 py-2 text-sm border rounded-lg inline-flex items-center gap-1"
              onClick={() => { setPickerOpen(false); setAddOpen(true); }}
            >
              <PlusCircle className="h-4 w-4" />
              Add
            </button>
          </div>

          <div className="max-h-64 overflow-auto -mx-2 px-2">
            {filtered.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">No clients found</div>
            ) : (
              <ul className="divide-y">
                {filtered.map((c) => {
                  const isSel = c.id === value;
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => { onChange(c.id); setPickerOpen(false); }}
                        className={`w-full text-left py-2.5 px-2 rounded hover:bg-muted/50 flex items-center justify-between ${isSel ? "bg-muted/40" : ""}`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{c.name}</div>
                          {c.email ? <div className="text-[11px] text-muted-foreground truncate">{c.email}</div> : null}
                        </div>
                        {isSel ? (
                          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
                          </svg>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button className="px-3 py-2 text-sm border rounded-lg" onClick={() => setPickerOpen(false)}>Close</button>
          </div>
        </div>
      ) : null}

      {/* Quick add popup, includes Tax ID and saves to API */}
      <QuickAddClient
        open={addOpen}
        onClose={() => setAddOpen(false)}
        defaultCurrency={defaultCurrency}
        onCreated={(c) => {
          // update parent state if provided
          onClientCreated?.(c as any);
          // select the newly created client
          onChange(c.id);
        }}
      />
    </section>
  );
}
