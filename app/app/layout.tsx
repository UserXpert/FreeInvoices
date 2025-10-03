import Link from "next/link";
import { UserBadge } from "@/components/auth/UserBadge";
import { AdProvider } from "@/components/ad/AdProvider";
import { Sidebar } from "@/components/shell/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid" style={{ gridTemplateRows: "auto 1fr auto" }}>
      <header className="flex items-center justify-between border-b px-4 h-12">
        <Link href="/app/dashboard" className="font-semibold tracking-tight">Smart Invoice Maker</Link>
        <UserBadge />
      </header>

      <div className="grid" style={{ gridTemplateColumns: "220px 1fr" }}>
        <aside className="border-r">
          <Sidebar />
        </aside>
        <main className="p-4">{children}</main>
      </div>

      <footer className="border-t">
        <AdProvider />
      </footer>
    </div>
  );
}
