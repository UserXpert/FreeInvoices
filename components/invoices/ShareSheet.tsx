"use client";
import { Link as LinkIcon, Mail, MessageSquare } from "lucide-react";
import BottomSheet from "./BottomSheet";

export default function ShareSheet({
  open, onClose, url, number, clientName,
}: { open: boolean; onClose: () => void; url: string; number: string; clientName: string }) {
  if (!open) return null;
  const subject = `Invoice ${number}`;
  const text = `Please view your invoice, ${clientName}.`;
  const encoded = encodeURIComponent(`${text} ${url}`);

  const actions = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encoded}`, Icon: MessageSquare },
    { label: "Email", href: `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text + "\n" + url)}`, Icon: Mail },
    { label: "SMS", href: `sms:?&body=${encoded}`, Icon: MessageSquare },
  ];

  async function copyLink() {
    try { await navigator.clipboard.writeText(url); onClose(); alert("Link copied"); } catch {}
  }

  return (
    <BottomSheet open={open} onClose={onClose} title="Share invoice">
      <div className="grid gap-2">
        {actions.map(a => (
          <a key={a.label} href={a.href} target="_blank" rel="noopener noreferrer"
             className="w-full px-4 py-3 rounded-lg border flex items-center justify-between">
            <span className="text-sm">{a.label}</span>
            <a.Icon className="h-4 w-4" />
          </a>
        ))}
        <button onClick={copyLink} className="w-full px-4 py-3 rounded-lg border flex items-center justify-between">
          <span className="text-sm">Copy link</span>
          <LinkIcon className="h-4 w-4" />
        </button>
      </div>
    </BottomSheet>
  );
}
