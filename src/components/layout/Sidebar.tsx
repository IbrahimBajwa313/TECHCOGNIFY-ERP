"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Tags,
  Users,
  FileText,
  Fingerprint,
  Receipt,
  FolderOpen,
  Store,
  BarChart3,
  Bell,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/layout/Logo";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/price-list", label: "Price List", icon: Tags },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/quotations", label: "Quotations", icon: FileText },
  { href: "/inventory", label: "Inventory", icon: Store },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/attendance", label: "Attendance", icon: Fingerprint },
  { href: "/expenses", label: "Expenses", icon: Wallet },
  { href: "/documents", label: "Documents", icon: FolderOpen },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/pos", label: "Quick POS", icon: Receipt },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="no-print tc-sidebar-glow relative flex h-full w-60 shrink-0 flex-col bg-tc-black">
      <div className="absolute inset-x-0 top-0 h-px tc-gradient-h opacity-80" />
      <div className="border-b border-white/10 px-4 py-5">
        <Logo height={48} />
        <p className="mt-1.5 text-xs text-tc-mint/80">Retail ERP</p>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-all duration-200",
                active
                  ? "bg-white/10 font-medium text-white shadow-inner"
                  : "text-white/55 hover:bg-white/5 hover:text-white/90"
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full tc-gradient-h" />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0 transition-colors",
                  active ? "text-tc-mint" : "opacity-70 group-hover:text-tc-mint/80"
                )}
              />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2 rounded-lg border border-tc-mint/20 bg-white/5 px-3 py-2.5 text-xs text-white/70 backdrop-blur-sm">
          <span className="flex h-6 w-6 items-center justify-center rounded-md tc-gradient">
            <Bell className="h-3.5 w-3.5 text-white" />
          </span>
          <span>3 locations active</span>
        </div>
      </div>
    </aside>
  );
}
