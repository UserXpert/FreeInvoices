"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, Boxes, FileText, Palette, Settings } from "lucide-react"
import clsx from "clsx"

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/items", label: "Items", icon: Boxes },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/templates", label: "Templates", icon: Palette },
  { href: "/settings", label: "Settings", icon: Settings }
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="row-span-2 flex flex-col border-r">
      <div className="flex h-14 items-center justify-center border-b">
        <Link href="/dashboard" className="h-8 w-8 rounded-lg bg-brand block" />
      </div>
      <nav className="flex flex-1 flex-col items-center gap-2 py-4 text-xs">
        {items.map(i => {
          const active = pathname.startsWith(i.href)
          const Icon = i.icon
          return (
            <Link key={i.href} href={i.href} className={clsx("flex w-14 flex-col items-center gap-1 rounded-lg px-2 py-2 hover:bg-gray-50", active && "bg-gray-100")}>
              <Icon size={20} />
              <span>{i.label}</span>
            </Link>
          )
        })}
      </nav>
      <div className="p-2 text-center text-[10px] text-gray-500">v1.0</div>
    </aside>
  )
}
