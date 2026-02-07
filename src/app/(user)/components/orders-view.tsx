"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Search } from "lucide-react";
import { getOrdersPage } from "../actions/orders";
import { orderStatusLabel } from "@/lib/order-utils";

type OrderItem = {
  productName: string;
  price: number;
  quantity: number;
  amount: number;
};

type Order = {
  id: string;
  orderNo: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: OrderItem[];
};

const STATUS_TABS = [
  { value: "", label: "全部" },
  { value: "pending_paid", label: "待付款" },
  { value: "paid", label: "已支付" },
  { value: "completed", label: "已完成" },
];

export function OrdersView({
  initialOrders,
  totalCount,
  pageSize,
  currentStatus,
}: {
  initialOrders: Order[];
  totalCount: number;
  pageSize: number;
  currentStatus: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialOrders.length >= pageSize && initialOrders.length < totalCount);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    setOrders(initialOrders);
    setPage(1);
    setHasMore(initialOrders.length >= pageSize && initialOrders.length < totalCount);
  }, [currentStatus, initialOrders.length, pageSize, totalCount]);

  const setStatus = (status: string) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    router.push(`/orders?${params.toString()}`);
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const data = await getOrdersPage({
        page: nextPage,
        status: currentStatus || undefined,
      });
      setOrders((prev) => {
        const next = [...prev, ...data.orders];
        setHasMore(next.length < data.totalCount);
        return next;
      });
      setPage(nextPage);
    } catch {
      setHasMore(false);
    }
    setLoadingMore(false);
  };

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      <header className="sticky top-0 z-10 bg-white border-b border-neutral-100">
        <div className="flex items-center gap-2 px-3 py-3">
          <Link href="/me" className="p-2 -ml-2 rounded-full hover:bg-neutral-100">
            <ChevronLeft className="h-5 w-5 text-neutral-700" />
          </Link>
          <div className="flex-1 flex items-center gap-2 rounded-full bg-neutral-100 px-4 py-2">
            <Search className="h-4 w-4 text-neutral-400" />
            <span className="text-sm text-neutral-400">品牌名/商品名/订单号</span>
          </div>
        </div>

        <div className="flex gap-6 px-4 pb-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value || "all"}
              type="button"
              onClick={() => setStatus(tab.value)}
              className={`pb-2 text-sm font-medium ${
                currentStatus === tab.value
                  ? "text-neutral-900 border-b-2 border-neutral-900"
                  : "text-neutral-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-neutral-500">
          <p className="text-sm">暂无订单</p>
        </div>
      ) : (
        <ul className="space-y-3 p-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/orders/${order.id}`}
                className="block rounded-xl bg-white p-4 shadow-sm border border-neutral-100 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-center">
                  <span className="text-sm text-neutral-500">{orderStatusLabel(order.status)}</span>
                  <span className="text-xs text-neutral-400">
                    {new Date(order.createdAt).toLocaleString("zh-CN")}
                  </span>
                </div>
                {order.items.length > 0 && (
                  <p className="mt-2 text-sm text-neutral-800 line-clamp-2">
                    {order.items.map((i) => i.productName).join(" ")}
                  </p>
                )}
                <p className="mt-2 text-base font-semibold text-[#FF1801]">
                  实付款 ¥{order.totalAmount.toFixed(2)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {hasMore && orders.length > 0 && (
        <div className="flex justify-center py-6">
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore}
            className="text-sm text-[#FF1801] font-medium"
          >
            {loadingMore ? "加载中…" : "加载更多"}
          </button>
        </div>
      )}
      {!hasMore && orders.length > 0 && (
        <p className="py-8 text-center text-sm text-neutral-400">到底啦～</p>
      )}
    </div>
  );
}
