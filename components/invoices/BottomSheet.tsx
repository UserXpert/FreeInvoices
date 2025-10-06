"use client";
export default function BottomSheet({ open, onClose, title, children }:{
  open: boolean; onClose: () => void; title?: string; children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50">
      <button aria-label="Close" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white p-4 shadow-2xl">
        <div className="mx-auto h-1 w-10 rounded bg-gray-300 mb-3" />
        {title ? <div className="text-sm font-medium mb-2">{title}</div> : null}
        {children}
        <div className="mt-3">
          <button onClick={onClose} className="w-full rounded-lg border px-4 py-2 text-sm">Close</button>
        </div>
      </div>
    </div>
  );
}
