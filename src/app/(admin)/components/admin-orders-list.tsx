"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAdminOrders } from "../actions/orders";
import { orderStatusLabel } from "@/lib/order-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type OrderRow = {
  id: string;
  orderNo: string;
  userId: string;
  totalAmount: number;
  status: string;
  createdAt: Date;
};

type InitialData = {
  orders: OrderRow[];
  totalCount: number;
  pageSize: number;
  page: number;
};

type Filters = { status: string; startTime: string; endTime: string };

export function AdminOrdersList({
  initialData,
  initialFilters,
}: {
  initialData: InitialData;
  initialFilters: Filters;
}) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [currentPage, setCurrentPage] = useState(initialData.page);
  const [status, setStatus] = useState(initialFilters.status);
  const [startTime, setStartTime] = useState(initialFilters.startTime);
  const [endTime, setEndTime] = useState(initialFilters.endTime);
  const [loading, setLoading] = useState(false);

  function buildSearchParams(p: number) {
    const params = new URLSearchParams();
    params.set("page", String(p));
    if (status) params.set("status", status);
    if (startTime) params.set("startTime", startTime);
    if (endTime) params.set("endTime", endTime);
    return params.toString();
  }

  async function handleFilter(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const next = await getAdminOrders({
        page: 1,
        status: status || undefined,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
      });
      setData(next);
      setCurrentPage(1);
      router.replace(`/dashboard/orders?${buildSearchParams(1)}`);
    } finally {
      setLoading(false);
    }
  }

  async function loadPage(p: number) {
    setLoading(true);
    try {
      const next = await getAdminOrders({
        page: p,
        status: status || undefined,
        startTime: startTime || undefined,
        endTime: endTime || undefined,
      });
      setData(next);
      setCurrentPage(p);
      router.replace(`/dashboard/orders?${buildSearchParams(p)}`);
    } finally {
      setLoading(false);
    }
  }

  const totalPages = Math.ceil(data.totalCount / data.pageSize) || 1;

  return (
    <div className="mt-6 space-y-4">
      <form onSubmit={handleFilter} className="flex flex-wrap items-end gap-4 rounded-lg border border-[#f0f0f0] p-4">
        <div className="space-y-1">
          <Label className="text-xs">订单状态</Label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
          >
            <option value="">全部</option>
            <option value="pending_paid">待支付</option>
            <option value="paid">已支付</option>
            <option value="completed">已完成</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">下单时间起</Label>
          <Input
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="h-9 w-auto"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs">下单时间止</Label>
          <Input
            type="datetime-local"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="h-9 w-auto"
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
              <th className="text-left p-3 font-medium text-[#000000d9]">订单号</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">用户 ID</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">总金额</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">下单时间</th>
              <th className="text-left p-3 font-medium text-[#000000d9]">状态</th>
              <th className="text-right p-3 font-medium text-[#000000d9]">操作</th>
            </tr>
          </thead>
          <tbody>
            {data.orders.map((o) => (
              <tr key={o.id} className="border-t border-[#f0f0f0]">
                <td className="p-3">{o.orderNo}</td>
                <td className="p-3 text-[#00000073]">{o.userId}</td>
                <td className="p-3">¥{o.totalAmount.toFixed(2)}</td>
                <td className="p-3 text-[#00000073]">
                  {new Date(o.createdAt).toLocaleString("zh-CN")}
                </td>
                <td className="p-3">{orderStatusLabel(o.status)}</td>
                <td className="p-3 text-right">
                  <Link
                    href={`/dashboard/orders/${o.id}`}
                    className="inline-flex h-8 items-center rounded-md px-3 text-xs hover:bg-accent hover:text-accent-foreground"
                  >
                    查看详情
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.totalCount === 0 && (
        <p className="text-center text-[#00000073] py-8">暂无订单</p>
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
