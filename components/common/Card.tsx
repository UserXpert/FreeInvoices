"use client";
import Link from "next/link";

export function Card({ children }: { children: React.ReactNode }) {
  return <section className="bg-white rounded-xl shadow-sm p-3">{children}</section>;
}

export function CardLink({ icon, title, subtitle, href }: { icon: React.ReactNode; title: string; subtitle?: string; href: string }) {
  return (
    <Link href={href} className="block bg-white rounded-xl shadow-sm p-3">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center">{icon}</div>
        <div className="flex-1">
          <div className="text-sm font-medium">{title}</div>
          {subtitle ? <div className="text-[11px] text-muted-foreground">{subtitle}</div> : null}
        </div>
        <span className="text-muted-foreground">›</span>
      </div>
    </Link>
  );
}

export function RowTitle({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-9 w-9 rounded-full bg-blue-50 flex items-center justify-center">{icon}</div>
      <div className="text-sm font-medium">{title}</div>
    </div>
  );
}
