// components/shell/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LogOut,
  LayoutDashboard,
  Users,
  Package,
  Settings,
  ChartColumn,
  HelpCircle,
  BookOpen,
  Sparkles,
  CreditCard,
  User,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Image from "next/image";
import logo from "logo.png";

type SidebarProps = {
  collapsed?: boolean;
  onToggle?: () => void;
  onNavigate?: () => void; // used by mobile drawer to close on click
};

type NavItem = { label: string; href: string; icon: React.ComponentType<any> };
type Section = { label: string; items: NavItem[] };

const sections: Section[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/app/dashboard", icon: LayoutDashboard },
      { label: "Stats", href: "/app/stats", icon: ChartColumn },
    ],
  },
  {
    label: "Manage",
    items: [
      { label: "Clients", href: "/app/clients", icon: Users },
      { label: "Items", href: "/app/items", icon: Package },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Settings", href: "/app/settings", icon: Settings },
      { label: "Billing", href: "/app/billing", icon: CreditCard },
      { label: "Profile", href: "/app/profile", icon: User },
      { label: "Upgrade", href: "/app/upgrade", icon: Sparkles },
    ],
  },
];

export function Sidebar({ collapsed, onToggle, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className={`flex h-full ${collapsed ? "w-20" : "w-56"} bg-white`}>
      <div className="flex flex-col h-full w-full">
        {/* Header with logo and collapse toggle */}
        <div className="flex items-center justify-between px-3 py-3 border-b">
          <div className="flex items-center gap-2 overflow-hidden">
            {/* Logo placeholder */}
            <Image
        src={logo}
        alt="Company logo"
        width={30}
        height={30}
        className="object-contain"
        priority
      />
            {!collapsed && (
              <span className="text-sm font-semibold truncate">Free Invoice Maker</span>
            )}
          </div>
          {/* Collapse toggle visible only on desktop usage */}
          <button
            type="button"
            onClick={onToggle}
            className="hidden md:inline-flex p-2 rounded hover:bg-gray-100"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation sections */}
        <nav className="flex-[0.92] overflow-y-auto p-3 space-y-5" aria-label="Primary">
          {sections.map((section) => (
            <div key={section.label}>
              {!collapsed && (
                <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  {section.label}
                </div>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition
                        ${active ? "bg-blue-100 text-blue-700" : "text-gray-700 hover:bg-gray-100"}`}
                      aria-current={active ? "page" : undefined}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Helpful links footer */}
        <div className="px-3 py-2 border-t space-y-1">
          <a
            href="https://your-docs.example.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
            title={collapsed ? "Docs" : undefined}
          >
            <BookOpen className="h-4 w-4" />
            {!collapsed && <span>Docs</span>}
          </a>
          <a
            href="https://your-help.example.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
            title={collapsed ? "Help" : undefined}
          >
            <HelpCircle className="h-4 w-4" />
            {!collapsed && <span>Help</span>}
          </a>
          {/* Sign out */}
          <button
            onClick={() => signOut({ callbackUrl: "/signin" })}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
            title={collapsed ? "Sign Out" : undefined}
          >
            <LogOut className="h-4 w-4" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
