"use client";

import { Paperclip } from "lucide-react";

export default function AttachmentsCard() {
  return (
    <section className="bg-white rounded-xl shadow-sm p-3 cursor-pointer">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center">
          <Paperclip className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <div className="text-sm font-medium">Attachments</div>
          <div className="text-[11px] text-muted-foreground">Add attachments</div>
        </div>
        <span className="text-muted-foreground">›</span>
      </div>
    </section>
  );
}
