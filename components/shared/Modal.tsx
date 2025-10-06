// components/shared/Modal.tsx
"use client";

export default function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50">
      <button aria-label="Close" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-x-4 top-20 rounded-2xl bg-white p-4 shadow-2xl max-w-screen-sm mx-auto">
        {title && <div className="text-sm font-semibold mb-2">{title}</div>}
        {children}
        <div className="mt-3 flex justify-end">
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">Close</button>
        </div>
      </div>
    </div>
  );
}
