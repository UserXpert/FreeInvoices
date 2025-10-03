"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Boxes, FileText, Palette, Settings } from "lucide-react";
import clsx from "clsx";

const links = [
  { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/clients",   label: "Clients",   icon: Users },
  { href: "/app/items",     label: "Items",     icon: Boxes },
  { href: "/app/invoices",  label: "Invoices",  icon: FileText },
  { href: "/app/templates", label: "Templates", icon: Palette },
  { href: "/app/settings",  label: "Settings",  icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <nav className="p-2">
      <ul className="space-y-1">
        {links.map(l => {
          const Icon = l.icon;
          const active = pathname?.startsWith(l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                className={clsx(
                  "flex items-center gap-2 rounded px-2 py-2 text-sm",
                  active ? "bg-accent text-accent-foreground" : "hover:bg-muted"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{l.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
