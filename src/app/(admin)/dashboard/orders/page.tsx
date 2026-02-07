import { getAdminSession } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { getAdminOrderStats, getAdminOrders } from "../../actions/orders";
import { orderStatusLabel } from "@/lib/order-utils";
import Link from "next/link";
import { AdminOrdersList } from "../../components/admin-orders-list";

type Props = {
  searchParams: Promise<{ page?: string; status?: string; startTime?: string; endTime?: string }>;
};

export default async function AdminOrdersPage({ searchParams }: Props) {
  const session = await getAdminSession();
  if (!session) redirect("/dashboard");

  const { page, status, startTime, endTime } = await searchParams;
  const pageNum = Math.max(1, parseInt(String(page || "1"), 10) || 1);

  const [stats, listData] = await Promise.all([
    getAdminOrderStats(),
    getAdminOrders({
      page: pageNum,
      status,
      startTime,
      endTime,
    }),
  ]);

  return (
    <div>
      <h1 className="text-lg font-semibold text-[#000000d9]">订单管理</h1>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-[#f0f0f0] bg-[#fafafa] p-4">
          <div className="text-sm text-[#00000073]">累计总订单数</div>
          <div className="mt-1 text-2xl font-semibold">{stats.orderCount}</div>
        </div>
        <div className="rounded-lg border border-[#f0f0f0] bg-[#fafafa] p-4">
          <div className="text-sm text-[#00000073]">累计总金额（已支付/已完成）</div>
          <div className="mt-1 text-2xl font-semibold">¥{stats.totalAmount.toFixed(2)}</div>
        </div>
      </div>

      <AdminOrdersList
        initialData={listData}
        initialFilters={{ status: status ?? "", startTime: startTime ?? "", endTime: endTime ?? "" }}
      />
    </div>
  );
}
