"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function MeView({ nickname, avatar }: { nickname: string; avatar: string }) {
  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      <div className="bg-[#FF1801] px-5 pt-10 pb-14 text-white">
        <div className="flex items-center gap-4">
          <img
            src={avatar}
            alt=""
            className="h-16 w-16 rounded-full border-2 border-white/30 object-cover"
          />
          <div>
            <p className="text-lg font-semibold">{nickname}</p>
          </div>
        </div>
      </div>

      <div className="mx-3 -mt-5 rounded-2xl bg-white shadow-sm border border-neutral-100 overflow-hidden">
        <Link
          href="/orders"
          className="flex items-center justify-between px-4 py-4 text-neutral-900 hover:bg-neutral-50 transition-colors"
        >
          <span className="font-medium">订单列表</span>
          <ChevronRight className="h-5 w-5 text-neutral-400" />
        </Link>
      </div>
    </div>
  );
}
