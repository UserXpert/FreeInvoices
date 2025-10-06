"use client";
import Modal from "./Modal";

const TEMPLATES = [
  { slug: "clean", name: "Clean" },
  { slug: "minimal", name: "Minimal" },
  { slug: "classic", name: "Classic" },
];

export default function TemplatePicker({
  open, onClose, current, onSelect,
}: { open: boolean; onClose: () => void; current: string; onSelect: (slug: string) => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Choose template">
      <div className="grid gap-2">
        {TEMPLATES.map(t => (
          <button key={t.slug} onClick={() => onSelect(t.slug)}
            className={`w-full rounded-lg border px-4 py-3 text-left ${current === t.slug ? "bg-blue-50 border-blue-200" : "bg-white"}`}>
            <div className="text-sm font-medium">{t.name}</div>
            <div className="text-xs text-neutral-500">{t.slug}</div>
          </button>
        ))}
      </div>
    </Modal>
  );
}
