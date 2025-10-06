// components/invoices/BrandingCard.tsx
"use client";

import { useState } from "react";
import { Image as ImageIcon, PenLine, X } from "lucide-react";
import Modal from "@/components/shared/Modal";
import LogoUploader from "@/components/invoices/LogoUploader";
import SignaturePad from "@/components/invoices/SignaturePad";

export type BrandOptions = {
  logoDataUrl?: string;
  signatureDataUrl?: string;
  companyName?: string; // new
};

export default function BrandingCard({
  value,
  onChange,
}: {
  value: BrandOptions;
  onChange: (next: BrandOptions) => void;
}) {
  const [logoOpen, setLogoOpen] = useState(false);
  const [signOpen, setSignOpen] = useState(false);

  return (
    <section className="rounded-2xl border bg-white p-4">
      <h3 className="text-sm font-semibold">Branding</h3>

      {/* company name */}
      <div className="mt-3">
        <label className="block text-xs text-gray-600">Company name</label>
        <input
          type="text"
          value={value.companyName ?? ""}
          onChange={(e) => onChange({ ...value, companyName: e.target.value })}
          placeholder="Your company name"
          className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {/* Logo box */}
        <UploadBox
          label="Add Logo"
          icon={<ImageIcon className="h-5 w-5 text-white" />}
          preview={value.logoDataUrl}
          onAdd={() => setLogoOpen(true)}
          onClear={() => onChange({ ...value, logoDataUrl: undefined })}
        />

        {/* Signature box */}
        <UploadBox
          label="Add Sign"
          icon={<PenLine className="h-5 w-5 text-white" />}
          preview={value.signatureDataUrl}
          onAdd={() => setSignOpen(true)}
          onClear={() => onChange({ ...value, signatureDataUrl: undefined })}
          aspect="wide"
        />
      </div>

      {/* Logo modal */}
      <Modal open={logoOpen} onClose={() => setLogoOpen(false)} title="Upload logo">
        <LogoUploader
          onPicked={(file) => {
            const reader = new FileReader();
            reader.onload = () => {
              onChange({ ...value, logoDataUrl: String(reader.result || "") });
              setLogoOpen(false);
            };
            reader.readAsDataURL(file);
          }}
        />
      </Modal>

      {/* Signature modal */}
      <Modal open={signOpen} onClose={() => setSignOpen(false)} title="Add signature">
        <SignaturePad
          onSave={(dataUrl) => {
            onChange({ ...value, signatureDataUrl: dataUrl });
            setSignOpen(false);
          }}
        />
      </Modal>
    </section>
  );
}

/* Upload card with blue accent and preview-in-box */
function UploadBox({
  label,
  icon,
  preview,
  onAdd,
  onClear,
  aspect = "square",
}: {
  label: string;
  icon: React.ReactNode;
  preview?: string;
  onAdd: () => void;
  onClear: () => void;
  aspect?: "square" | "wide";
}) {
  const aspectClass = aspect === "wide" ? "h-28" : "h-28";

  return (
    <div
      className={`relative ${aspectClass} rounded-2xl border border-blue-400/80 p-2 bg-blue-50/40 hover:bg-blue-50 transition`}
    >
      {preview ? (
        <button
          type="button"
          onClick={onAdd}
          className="group relative grid h-full w-full place-items-center overflow-hidden rounded-xl bg-white"
          title={label}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="preview"
            className={`h-full w-full object-contain ${aspect === "wide" ? "p-3" : "p-3"}`}
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            className="absolute right-2 top-2 rounded-full bg-white/95 p-1 shadow hover:bg-white"
            aria-label="Remove"
            title="Remove"
          >
            <X className="h-4 w-4 text-gray-700" />
          </button>
        </button>
      ) : (
        <button
          type="button"
          onClick={onAdd}
          className="grid h-full w-full place-items-center rounded-xl text-gray-600"
          title={label}
        >
          <div className="grid place-items-center">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-blue-500">
              {icon}
            </div>
          </div>
          <div className="text-xs font-medium text-gray-500">{label}</div>
        </button>
      )}
    </div>
  );
}
