import { getSession } from "@/lib/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getOrderDetail } from "../../actions/orders";
import { orderStatusLabel } from "@/lib/order-utils";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) notFound();

  const { id } = await params;
  const order = await getOrderDetail(id, session.id);
  if (!order) notFound();

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-10 flex items-center border-b border-border bg-white px-3 py-2">
        <Link href="/orders" className="p-2 -ml-2">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <span className="flex-1 text-center font-medium">订单详情</span>
      </header>

      <div className="p-4 space-y-4">
        <div className="rounded-lg border border-border p-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">订单信息</h3>
          <p className="text-sm">订单号：{order.orderNo}</p>
          <p className="text-sm mt-1">用户ID：{order.userId}</p>
          <p className="text-sm mt-1">总金额：¥{order.totalAmount.toFixed(2)}</p>
          <p className="text-sm mt-1">下单时间：{new Date(order.createdAt).toLocaleString("zh-CN")}</p>
          <p className="text-sm mt-1">状态：{orderStatusLabel(order.status)}</p>
        </div>

        <div className="rounded-lg border border-border p-4">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">商品明细</h3>
          <ul className="space-y-2">
            {order.items.map((item, i) => (
              <li key={i} className="flex justify-between text-sm">
                <span className="flex-1 line-clamp-2">{item.productName}</span>
                <span className="shrink-0 ml-2">¥{item.price} × {item.quantity} = ¥{item.amount.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
