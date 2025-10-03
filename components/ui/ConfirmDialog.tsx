"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import * as React from "react";

type BaseProps = {
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean; // red confirm button
  onConfirm?: () => Promise<void> | void;
  onCancel?: () => void;
  /** Optional: close when user clicks backdrop (default true) */
  closeOnBackdrop?: boolean;
  /** Optional: additional content below description (e.g., warnings) */
  children?: React.ReactNode;
  /** Test id */
  "data-testid"?: string;
};

type ControlledProps = BaseProps & {
  open: boolean;
  setOpen: (v: boolean) => void;
  /** If provided, no trigger is rendered; control opening yourself. */
  asChild?: true;
  /** No trigger when controlled. */
};

type UncontrolledProps = BaseProps & {
  /** Render a trigger button; clicking opens dialog */
  trigger?: React.ReactNode;
  /** No `open`/`setOpen` required in uncontrolled mode */
  open?: never;
  setOpen?: never;
  asChild?: never;
};

export function ConfirmDialog(props: ControlledProps | UncontrolledProps) {
  const {
    title = "Are you sure?",
    description = "This action cannot be undone.",
    confirmText = "Confirm",
    cancelText = "Cancel",
    destructive = false,
    onConfirm,
    onCancel,
    closeOnBackdrop = true,
    children,
    "data-testid": testid,
  } = props as BaseProps;

  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = Object.prototype.hasOwnProperty.call(props, "open");
  const open = (props as ControlledProps).open ?? internalOpen;
  const setOpen = (props as ControlledProps).setOpen ?? setInternalOpen;

  const containerRef = useRef<HTMLDivElement>(null);
  const confirmBtnRef = useRef<HTMLButtonElement>(null);

  // Focus the confirm button when opened
  useEffect(() => {
    if (open) {
      const id = setTimeout(() => confirmBtnRef.current?.focus(), 0);
      return () => clearTimeout(id);
    }
  }, [open]);

  function handleBackdrop(e: React.MouseEvent<HTMLDivElement>) {
    if (!closeOnBackdrop) return;
    if (e.target === containerRef.current) setOpen(false);
  }

  async function handleConfirm() {
    try {
      await onConfirm?.();
    } finally {
      setOpen(false);
    }
  }

  return (
    <>
      {/* Trigger (uncontrolled mode) */}
      {!isControlled && (props as UncontrolledProps).trigger ? (
        <span
          onClick={() => setOpen(true)}
          className="inline-flex"
          role="button"
        >
          {(props as UncontrolledProps).trigger}
        </span>
      ) : null}

      {/* Portal-less modal */}
      {open ? (
        <div
          ref={containerRef}
          onMouseDown={handleBackdrop}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          data-testid={testid}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="mx-4 w-full max-w-md rounded-xl bg-white shadow-xl dark:bg-neutral-900"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b px-4 py-3">
              <h3 className="text-sm font-medium">{title}</h3>
              <button
                onClick={() => setOpen(false)}
                className="p-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-4 py-3 space-y-3">
              <p className="text-sm text-muted-foreground">{description}</p>
              {children ? <div className="text-sm">{children}</div> : null}
            </div>

            <div className="flex items-center justify-end gap-2 border-t px-4 py-3">
              <button
                type="button"
                onClick={() => {
                  onCancel?.();
                  setOpen(false);
                }}
                className="rounded border px-3 py-2 text-sm"
              >
                {cancelText}
              </button>
              <button
                ref={confirmBtnRef}
                type="button"
                onClick={handleConfirm}
                className={`rounded px-3 py-2 text-sm text-white ${
                  destructive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-primary hover:bg-primary/90"
                }`}
              >
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

/** Convenience wrapper: renders a red-trash button that opens a confirm dialog */
export function ConfirmDeleteButton({
  onConfirm,
  children,
  label = "Delete",
  description = "This will permanently remove the item. This action cannot be undone.",
  small = false,
}: {
  onConfirm: () => Promise<void> | void;
  children?: React.ReactNode; // optional custom trigger
  label?: string;
  description?: string;
  small?: boolean;
}) {
  const trigger =
    children ?? (
      <button
        type="button"
        className={small
          ? "inline-flex items-center gap-1 text-red-600 hover:text-red-800"
          : "inline-flex items-center gap-2 rounded border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50"}
        aria-label="Delete"
      >
        {/* simple trash icon using tailwind/lucide-like shape */}
        <svg className={small ? "h-4 w-4" : "h-4 w-4"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 6h18M8 6v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </svg>
        {!small ? <span>{label}</span> : null}
      </button>
    );

  return (
    <ConfirmDialog
      trigger={trigger}
      title={label}
      description={description}
      destructive
      confirmText={label}
      onConfirm={onConfirm}
    />
  );
}
