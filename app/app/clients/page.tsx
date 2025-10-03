"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Client = {
  id: string; name: string;
  email?: string | null; phone?: string | null;
  addressLine1?: string | null; addressLine2?: string | null;
  currency?: string | null;
};

export default function ClientsListPage() {
  const [list, setList] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/clients");
    const json = await res.json();
    setList(json.data || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Clients</h1>
          <p className="text-sm text-muted-foreground">Manage your client library.</p>
        </div>
        <Link href="/app/clients/new" className="rounded px-3 py-2 bg-primary text-primary-foreground">Add client</Link>
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : null}

      <div className="grid gap-2">
        {list.length === 0 ? <p className="text-sm text-muted-foreground">No clients yet.</p> : null}
        {list.map(c => (
          <Link key={c.id} href={`/app/clients/${c.id}`} className="border rounded px-3 py-2 text-sm block hover:bg-muted/40">
            <div className="flex items-center justify-between">
              <div className="font-medium">{c.name}</div>
              <span className="text-xs">{c.currency || ""}</span>
            </div>
            <div className="text-muted-foreground">{c.email || "No email"}{c.phone ? `, ${c.phone}` : ""}</div>
            {(c.addressLine1 || c.addressLine2) ? (
              <div className="text-muted-foreground">{[c.addressLine1, c.addressLine2].filter(Boolean).join(", ")}</div>
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
