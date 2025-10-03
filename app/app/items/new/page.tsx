"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ItemForm, ItemFormValues } from "@/components/items/ItemForm";

export default function NewItemPage() {
  const router = useRouter();

  async function create(values: ItemFormValues) {
    const res = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      throw new Error(j.error || "Create failed");
    }
    const { data } = await res.json();
    router.replace(`/app/items/${data.id}`);
  }

  return (
    <div className="grid gap-6">
      <div>
        <Link href="/app/items" className="text-sm text-muted-foreground hover:underline">Back to items</Link>
        <h1 className="text-xl font-semibold mt-1">New Item</h1>
        <p className="text-sm text-muted-foreground">Fill in details and save.</p>
      </div>
      <ItemForm submitLabel="Create item" onSubmit={create} />
    </div>
  );
}
