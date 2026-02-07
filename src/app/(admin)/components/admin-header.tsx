"use client";

import { adminLogout } from "../actions/auth";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AdminHeader({ username }: { username: string }) {
  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-6 bg-white border-b border-[#f0f0f0]">
      <div className="text-[#000000d9] font-medium">工作台</div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-[#00000073]">{username}</span>
        <form action={adminLogout}>
          <Button type="submit" variant="ghost" size="sm" className="gap-1">
            <LogOut className="w-4 h-4" />
            退出
          </Button>
        </form>
      </div>
    </header>
  );
}
