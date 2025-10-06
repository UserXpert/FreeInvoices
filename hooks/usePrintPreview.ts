// hooks/usePrintPreview.ts
"use client";

import { useRef } from "react";

type PdfOpts = {
  filename?: string;
  marginMm?: number;
};

export function usePrintPreview() {
  const previewRef = useRef<HTMLDivElement | null>(null);

  // Call this when you want to save, pass a filename each time
  async function downloadPDF(filenameOrOpts?: string | PdfOpts) {
    const el = previewRef.current;
    if (!el) return;

    const opts: PdfOpts =
      typeof filenameOrOpts === "string"
        ? { filename: filenameOrOpts }
        : (filenameOrOpts || {});

    const filename = opts.filename || "invoice.pdf";

    // Lazy import to avoid SSR/bundle issues
    const html2pdf = (await import("html2pdf.js")).default;

    const config = {
      margin: 10, // mm
      filename,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 }, // sharper
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" as const },
    };

    return html2pdf().set(config).from(el).save();
  }

  return { previewRef, downloadPDF };
}
