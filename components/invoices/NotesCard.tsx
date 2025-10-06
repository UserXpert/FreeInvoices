"use client";

import { NotebookPen } from "lucide-react";

type Props = {
  value: string;
  onChange: (v: string) => void;
};

export default function NotesCard({ value, onChange }: Props) {
  return (
    <section className="bg-white rounded-xl shadow-sm p-3">
      <div className="flex items-center gap-3 mb-2">
        <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center">
          <NotebookPen className="h-5 w-5" />
        </div>
        <div className="text-sm font-medium">Notes</div>
      </div>
      <textarea
        className="mt-1 w-full border rounded-lg px-2 py-2 text-sm min-h-[80px]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </section>
  );
}
