// components/invoices/ActionBar.tsx
"use client";

import { Share2, Download, Edit3, MoreHorizontal } from "lucide-react";

type Props = {
  onShare: () => void;
  onDownload: () => void;
  onEdit: () => void;
  onMore: () => void;
};

export default function ActionBar({ onShare, onDownload, onEdit, onMore }: Props) {
  return (
    <div className="mt-4 grid grid-cols-4 gap-3">
      <RoundAction label="Share" Icon={Share2} onClick={onShare} />
      <RoundAction label="Download" Icon={Download} onClick={onDownload} />
      <RoundAction label="Edit" Icon={Edit3} onClick={onEdit} />
      <RoundAction label="More" Icon={MoreHorizontal} onClick={onMore} />
    </div>
  );
}

function RoundAction({
  label,
  Icon,
  onClick,
  disabled,
}: {
  label: string;
  Icon: React.ComponentType<any>;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group flex flex-col items-center justify-center gap-2 disabled:opacity-50"
      aria-label={label}
      title={label}
    >
      <span
        className="
          grid h-12 w-12 place-items-center rounded-full
          bg-blue-600 text-white shadow-sm
          transition-transform duration-150
          group-active:scale-95
        "
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="text-xs font-medium text-gray-800">{label}</span>
    </button>
  );
}
