"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAdminUsers } from "../actions/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type UserRow = {
  id: string;
  userUserId: string;
  phone: string;
  nickname: string;
  address: string | null;
  createdAt: Date;
};

type InitialData = {
  users: UserRow[];
  totalCount: number;
  pageSize: number;
  page: number;
};

export function AdminUsersList({
  initialData,
  initialUserId,
  initialPhone,
}: {
  initialData: InitialData;
  initialUserId: string;
  initialPhone: string;
}) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [userId, setUserId] = useState(initialUserId);
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(initialData.page);

  function buildSearchParams(p: number) {
    const params = new URLSearchParams();
    params.set("page", String(p));
    if (userId) params.set("userId", userId);
    if (phone) params.set("phone", phone);
    return params.toString();
  }

  async function handleFilter(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const next = await getAdminUsers({
        page: 1,
        userId: userId || undefined,
        phone: phone || undefined,
      });
      setData(next);
      setCurrentPage(1);
      router.replace(`/dashboard/users?${buildSearchParams(1)}`);
    } finally {
      setLoading(false);
    }
  }

  async function loadPage(p: number) {
    setLoading(true);
    try {
      const next = await getAdminUsers({
        page: p,
        userId: userId || undefined,
        phone: phone || undefined,
      });
      setData(next);
      setCurrentPage(p);
      router.replace(`/dashboard/users?${buildSearchParams(p)}`);
    } finally {
      setLoading(false);
    }
  }

  const totalPages = Math.ceil(data.totalCount / data.pageSize) || 1;

  return (
    <div className="mt-4 space-y-4">
      <form onSubmit={handleFilter} className="flex flex-wrap items-end gap-4 rounded-lg border border-[#f0f0f0] p-4">
        <div className="space-y-1">
          <Label className="text-xs">用户 ID</Label>
          <Input
            placeholder="userUserId"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="h-9 w-40"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">手机号</Label>
          <Input
            placeholder="手机号"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-9 w-40"
          />
        </div>
        <Button type="submit" variant="secondary" disabled={loading}>
          筛选
        </Button>
      </form>

      <div className="rounded-md border border-[#f0f0f0] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#fafafa]">
            <tr>
              <th className="text-left p-3 font-medium text-[#000000d9]">用户 ID</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">手机号</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">昵称</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">用户地址</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">创建时间</th>
            </tr>
          </thead>
          <tbody>
            {data.users.map((u) => (
              <tr key={u.id} className="border-t border-[#f0f0f0]">
                <td className="p-3 text-[#00000073]">{u.userUserId}</td>
                <td className="p-3">{u.phone}</td>
                <td className="p-3">{u.nickname}</td>
                <td className="p-3 text-[#00000073]">{u.address ?? "—"}</td>
                <td className="p-3 text-[#00000073]">
                  {new Date(u.createdAt).toLocaleString("zh-CN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.totalCount === 0 && (
        <p className="text-center text-[#00000073] py-8">暂无用户</p>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-[#00000073]">
            共 {data.totalCount} 条，第 {currentPage} / {totalPages} 页
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1 || loading}
              onClick={() => loadPage(currentPage - 1)}
            >
              上一页
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages || loading}
              onClick={() => loadPage(currentPage + 1)}
            >
              下一页
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
