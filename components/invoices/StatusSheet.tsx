"use client";
import BottomSheet from "./BottomSheet";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
  { value: "overdue", label: "Overdue" },
  { value: "partial", label: "Partial" },
];

export default function StatusSheet({ open, onClose, value, onSelect, saving }:{
  open: boolean; onClose: () => void; value: string; onSelect: (s: string) => void; saving?: boolean;
}) {
  if (!open) return null;
  return (
    <BottomSheet open={open} onClose={onClose} title="Change status">
      <div className="grid gap-2">
        {STATUS_OPTIONS.map(opt => {
          const active = value === opt.value;
          return (
            <button key={opt.value} disabled={saving} onClick={() => onSelect(opt.value)}
              className={`w-full text-left px-4 py-3 rounded-lg border ${active ? "bg-blue-50 border-blue-200" : "bg-white"} disabled:opacity-50`}>
              {opt.label}
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
}
