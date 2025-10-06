// components/invoices/LogoUploader.tsx
"use client";

import { useRef } from "react";

export default function LogoUploader({ onPicked }: { onPicked: (file: File) => void }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPicked(f);
        }}
      />
      <p className="text-xs text-neutral-500">PNG or SVG recommended, it will be embedded in brand options.</p>
    </div>
  );
}
