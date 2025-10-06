// components/invoices/ItemsCard.tsx
"use client";

import { useMemo, useState } from "react";
import {
  GripVertical,
  PlusCircle,
  Trash2,
} from "lucide-react";
import { BottomSheet } from "@/components/common/BottomSheet";
import QuickAddItem from "@/components/items/QuickAddItem";

export type CatalogItem = {
  id: string;
  name: string;
  description?: string | null;
  unitPrice: number;
  taxRate?: number | null;
  unit?: string | null; // Hours, Qty, etc
};

export type LineItem = {
  itemId?: string | null;
  name: string;
  description?: string | null;
  unit?: string | null;
  qty: number;
  unitPrice: number;
  discount?: number;
  taxRate?: number;
};

type Props = {
  catalog: CatalogItem[];
  value: LineItem[];
  onChange: (items: LineItem[]) => void;
  currency?: string;
};

export default function ItemsCard({ catalog, value, onChange, currency = "INR" }: Props) {
  // compact list state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  // editor sheet
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  // drag state
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function fmt(n: number) {
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(n || 0));
    } catch {
      return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(Number(n || 0));
    }
  }

  function lineTotal(ln: LineItem) {
    const base = Math.max(0, Number(ln.qty || 0) * Number(ln.unitPrice || 0) - Number(ln.discount || 0));
    const tax = base * (Number(ln.taxRate || 0) / 100);
    return base + tax;
  }

  // reorder helpers (native HTML5 drag & drop)
  function onDragStart(e: React.DragEvent, index: number) {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = "move";
  }
  function onDragOver(e: React.DragEvent, overIndex: number) {
    e.preventDefault();
    if (dragIndex === null || dragIndex === overIndex) return;
  }
  function onDrop(e: React.DragEvent, dropIndex: number) {
    e.preventDefault();
    if (dragIndex === null || dragIndex === dropIndex) return;
    const next = [...value];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(dropIndex, 0, moved);
    onChange(next);
    setDragIndex(null);
  }
  function onDragEnd() {
    setDragIndex(null);
  }

  function addFromCatalog(it: CatalogItem) {
    const ln: LineItem = {
      itemId: it.id,
      name: it.name,
      description: it.description || "",
      unit: it.unit || null,
      qty: 1,
      unitPrice: Number(it.unitPrice || 0),
      discount: 0,
      taxRate: Number(it.taxRate || 0),
    };
    onChange([...value, ln]);
    setPickerOpen(false);
  }

  function addBlank() {
    onChange([
      ...value,
      { name: "", description: "", unit: null, qty: 1, unitPrice: 0, discount: 0, taxRate: 0 },
    ]);
  }

  // simple search inside picker section
  const [q, setQ] = useState("");
  const filteredCatalog = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return catalog;
    return catalog.filter((it) =>
      `${it.name} ${it.description ?? ""}`.toLowerCase().includes(n)
    );
  }, [catalog, q]);

  return (
    <section className="bg-white rounded-xl shadow-sm p-3">
      <div className="text-sm font-medium mb-2">Items</div>

      {/* Compact, draggable list */}
      <ul className="space-y-2">
        {value.length === 0 ? (
          <li className="text-xs text-muted-foreground">No items yet.</li>
        ) : (
          value.map((ln, idx) => (
  <li
    key={idx}
    draggable
    onDragStart={(e) => onDragStart(e, idx)}
    onDragOver={(e) => onDragOver(e, idx)}
    onDrop={(e) => onDrop(e, idx)}
    onDragEnd={onDragEnd}
    className={`rounded-lg border bg-white px-3 py-2 flex items-center justify-between transition
      ${dragIndex === idx ? "opacity-70" : ""}`}
  >
    {/* Row content button (click to edit) */}
    <button
      type="button"
      className="flex-1 grid grid-cols-[20px_1fr_auto] gap-2 items-center text-left"
      onClick={() => setEditingIndex(idx)}
      title="Edit item"
    >
      {/* Drag handle */}
      <span className="text-muted-foreground cursor-grab active:cursor-grabbing">
        <GripVertical className="h-4 w-4" />
      </span>

      {/* Name + inline details */}
      <div className="min-w-0">
        <div className="truncate text-sm">{ln.name || "Untitled item"}</div>
        <div className="text-[11px] text-muted-foreground truncate">
          {Number(ln.qty || 0)}
          {ln.unit ? ` ${ln.unit}` : ""}
          {" x "}
          {fmt(Number(ln.unitPrice || 0))}
          {Number(ln.discount || 0) ? `, less ${fmt(Number(ln.discount || 0))}` : ", less ₹0.00"}
          {`, tax ${Number(ln.taxRate || 0)} percent`}
        </div>
      </div>

      {/* Line total */}
      <div className="text-sm font-semibold">{fmt(lineTotal(ln))}</div>
    </button>

    {/* Remove button */}
    <button
      type="button"
      onClick={() => onChange(value.filter((_, i) => i !== idx))}
      className="ml-2 text-red-500 hover:text-red-700 p-1 rounded"
      title="Remove item"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  </li>
))
        )}
      </ul>

      {/* Add actions */}
      <div className="mt-3 gap-2">
        <button
          type="button"
          onClick={() => setPickerOpen((v) => !v)}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-sm rounded-lg bg-blue-50/50 hover:bg-blue-50/80"
        >
          <PlusCircle className="h-6 w-6 text-blue-500 hover:text-blue-700" />
          Add item
        </button>
        
      </div>

      {/* Picker area */}
      {pickerOpen ? (
        <div className="mt-3 rounded-xl border p-3 bg-white">
         <div className="mb-2 flex items-center gap-2">
  <input
    type="text"
    className="flex-1 border rounded-lg px-3 py-2 text-sm"
    placeholder="Search items"
    value={q}
    onChange={(e) => setQ(e.target.value)}
    autoFocus
  />
  <button
    type="button"
    className="shrink-0 whitespace-nowrap px-3 py-2 text-sm text-blue-500 bg-blue-50/50 hover:bg-blue-50/80 rounded-lg inline-flex items-center gap-1"
    onClick={() => {
      setPickerOpen(false);
      setAddOpen(true);
    }}
    title="Create new item"
  >
    <PlusCircle className="h-4 w-4" />
    <span>Add new</span>
  </button>
</div>

          <div className="max-h-64 overflow-auto -mx-2 px-2">
            {filteredCatalog.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">No items found</div>
            ) : (
              <ul className="divide-y">
                {filteredCatalog.map((it) => (
                  <li key={it.id}>
                    <button
                      type="button"
                      onClick={() => addFromCatalog(it)}
                      className="w-full text-left py-2.5 px-2 rounded hover:bg-muted/50 flex items-center justify-between"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{it.name}</div>
                        {it.description ? (
                          <div className="text-[11px] text-muted-foreground truncate">
                            {it.description}
                          </div>
                        ) : null}
                      </div>
                      <div className="text-sm font-semibold">{fmt(it.unitPrice)}</div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}

      {/* Quick add item sheet */}
      <QuickAddItem
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onCreated={(newItem) => {
          addFromCatalog({
            id: newItem.id,
            name: newItem.name,
            description: newItem.description || "",
            unitPrice: Number(newItem.unitPrice || 0),
            taxRate: Number(newItem.taxRate || 0),
            unit: newItem.unit || null,
          });
        }}
      />

      {/* Editor sheet for a single line */}
      <ItemEditorSheet
        currency={currency}
        lineIndex={editingIndex}
        line={editingIndex != null ? value[editingIndex] : null}
        onClose={() => setEditingIndex(null)}
        onChange={(next) => {
          if (editingIndex == null) return;
          const copy = [...value];
          copy[editingIndex] = next;
          onChange(copy);
        }}
        onRemove={() => {
          if (editingIndex == null) return;
          onChange(value.filter((_, i) => i !== editingIndex));
          setEditingIndex(null);
        }}
      />
    </section>
  );
}

/* ---------- Bottom-sheet line editor ---------- */

function ItemEditorSheet({
  line,
  lineIndex,
  onClose,
  onChange,
  onRemove,
  currency = "INR",
}: {
  line: LineItem | null;
  lineIndex: number | null;
  onClose: () => void;
  onChange: (ln: LineItem) => void;
  onRemove: () => void;
  currency?: string;
}) {
  if (lineIndex == null || line == null) return null;

  function fmt(n: number) {
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(n || 0));
    } catch {
      return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(Number(n || 0));
    }
  }

  const base =
    Math.max(0, Number(line.qty || 0) * Number(line.unitPrice || 0) - Number(line.discount || 0));
  const tax = base * (Number(line.taxRate || 0) / 100);
  const total = base + tax;

  return (
    <BottomSheet open={true} onClose={onClose} title="Edit item">
      <div className="space-y-3">
        <Field label="Name">
          <input
            className="w-full border rounded-lg px-2 py-2 text-sm"
            value={line.name}
            onChange={(e) => onChange({ ...line, name: e.target.value })}
            placeholder="Item name"
          />
        </Field>

        <Field label="Description">
          <textarea
            className="w-full border rounded-lg px-2 py-2 text-sm"
            value={line.description || ""}
            onChange={(e) => onChange({ ...line, description: e.target.value })}
            placeholder="Details"
          />
        </Field>

        <div className="grid grid-cols-4 gap-2">
          <SmallNumber label="Qty" value={line.qty} onChange={(v) => onChange({ ...line, qty: v })} />
          <SmallNumber label="Rate" value={line.unitPrice} onChange={(v) => onChange({ ...line, unitPrice: v })} />
          <SmallNumber label="Discount" value={line.discount || 0} onChange={(v) => onChange({ ...line, discount: v })} />
          <SmallNumber label="Tax %" value={line.taxRate || 0} onChange={(v) => onChange({ ...line, taxRate: v })} />
        </div>

        <div className="mt-1 flex items-center justify-between text-sm">
          <div className="text-muted-foreground">
            {Number(line.qty || 0)} x {fmt(Number(line.unitPrice || 0))}, less {fmt(Number(line.discount || 0))}, tax {Number(line.taxRate || 0)} percent
          </div>
          <div className="font-semibold">{fmt(total)}</div>
        </div>

        <div className="mt-3 flex justify-between">
          <button
            type="button"
            className="inline-flex items-center gap-1 px-3 py-2 text-sm border rounded-lg text-red-600"
            onClick={onRemove}
            title="Remove item"
          >
            <Trash2 className="h-4 w-4" />
            Remove
          </button>
          <button
            type="button"
            className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}

/* ---------- tiny inputs + labels ---------- */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      {children}
    </div>
  );
}

function SmallNumber({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | string;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <div className="text-[11px] text-muted-foreground mb-1">{label}</div>
      <input
        type="number"
        className="w-full border rounded-lg px-2 py-1.5 text-sm"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
