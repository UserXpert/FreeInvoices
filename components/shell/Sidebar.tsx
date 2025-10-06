// components/shell/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/app/dashboard" },
  { label: "Invoices", href: "/app/invoices" },
  { label: "Clients", href: "/app/clients" },
  { label: "Items", href: "/app/items" },
  { label: "Settings", href: "/app/settings" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full">
      {/* Top navigation links */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`block px-3 py-2 rounded-lg text-sm font-medium ${
              pathname.startsWith(item.href)
                ? "bg-blue-100 text-blue-700"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Sign Out button at bottom */}
      <div className="p-3 border-t">
        <button
          onClick={() => signOut({ callbackUrl: "/signin" })}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}
