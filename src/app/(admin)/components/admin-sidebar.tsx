"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "首页", icon: LayoutDashboard },
  { href: "/dashboard/products", label: "商品管理", icon: Package },
  { href: "/dashboard/orders", label: "订单管理", icon: ShoppingCart },
  { href: "/dashboard/users", label: "用户管理", icon: Users },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 bg-[#001529] text-white flex flex-col">
      <div className="p-4 border-b border-white/10">
        <Link href="/dashboard" className="font-semibold text-lg text-white">
          ST 管理后台
        </Link>
      </div>
      <nav className="flex-1 p-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                isActive
                  ? "bg-[#1890ff] text-white"
                  : "text-[rgba(255,255,255,0.65)] hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
