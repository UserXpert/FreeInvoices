"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Widget({ title, value, href }: { title: string; value: string; href: string }) {
  return (
    <Link href={href} className="rounded-lg border p-4 flex flex-col justify-between hover:bg-muted/40 transition">
      <div className="text-sm text-muted-foreground">{title}</div>
      <div className="flex items-center justify-between mt-2">
        <div className="text-2xl font-semibold">{value}</div>
        <ArrowRight size={18} className="text-muted-foreground" />
      </div>
    </Link>
  );
}
