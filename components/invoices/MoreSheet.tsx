"use client";
import BottomSheet from "./BottomSheet";
import { Palette, Printer, Copy, Trash2 } from "lucide-react";

export default function MoreSheet({
  open, onClose, onTemplates, onPrint, onDuplicate, onDelete,
}: {
  open: boolean; onClose: () => void;
  onTemplates: () => void; onPrint: () => void; onDuplicate: () => void; onDelete: () => void;
}) {
  if (!open) return null;
  return (
    <BottomSheet open={open} onClose={onClose} title="More actions">
      <div className="grid gap-2">
        <Row label="Templates" Icon={Palette} onClick={onTemplates} />
        <Row label="Print invoice" Icon={Printer} onClick={onPrint} />
        <Row label="Duplicate invoice" Icon={Copy} onClick={onDuplicate} />
        <Row label="Delete invoice" Icon={Trash2} danger onClick={onDelete} />
      </div>
    </BottomSheet>
  );
}

function Row({ label, Icon, onClick, danger }:{ label:string; Icon:any; onClick:()=>void; danger?:boolean }) {
  return (
    <button onClick={onClick}
      className={`w-full px-4 py-3 rounded-lg border flex items-center justify-between ${danger ? "text-red-600 border-red-200" : ""}`}>
      <span className="text-sm">{label}</span>
      <Icon className="h-4 w-4" />
    </button>
  );
}
