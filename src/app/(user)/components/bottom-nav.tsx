"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, ShoppingCart, User } from "lucide-react";

const tabs = [
  { href: "/goods", label: "商品", icon: ShoppingBag },
  { href: "/cart", label: "购物车", icon: ShoppingCart },
  { href: "/me", label: "我的", icon: User },
] as const;

function shouldShowNav(pathname: string): boolean {
  return pathname === "/goods" || pathname === "/cart" || pathname === "/me";
}

export function BottomNav() {
  const pathname = usePathname();
  if (!shouldShowNav(pathname)) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-14 items-center justify-around border-t border-neutral-200 bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.04)] safe-area-pb">
      {tabs.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center justify-center gap-0.5 px-4 py-2 text-xs transition-colors ${
              active ? "text-[#FF1801]" : "text-neutral-400"
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
