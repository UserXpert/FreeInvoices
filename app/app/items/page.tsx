"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = {
  id: string;
  name: string;
  unit?: string | null;
  unitPrice: number;
  taxRate?: number | null;
};

export default function ItemsListPage() {
  const [list, setList] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/items");
    const json = await res.json();
    setList(json.data || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function fmt(n: number, currency = "INR") {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(n || 0));
  }

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Items</h1>
          <p className="text-sm text-muted-foreground">Reusable services and products.</p>
        </div>
        <Link href="/app/items/new" className="rounded px-3 py-2 bg-primary text-primary-foreground">Add item</Link>
      </div>

      {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : null}

      <div className="grid gap-2">
        {list.length === 0 ? <p className="text-sm text-muted-foreground">No items yet.</p> : null}
        {list.map(it => (
          <Link key={it.id} href={`/app/items/${it.id}`} className="border rounded px-3 py-2 text-sm block hover:bg-muted/40">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{it.name}</div>
                <div className="text-muted-foreground">{it.unit || ""}</div>
              </div>
              <div className="text-right">
                <div>{fmt(it.unitPrice)}</div>
                <div className="text-xs text-muted-foreground">{typeof it.taxRate === "number" ? `${it.taxRate}% tax` : "No tax"}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
