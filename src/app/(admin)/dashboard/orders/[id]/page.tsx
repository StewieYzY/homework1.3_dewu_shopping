import { getAdminSession } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { getAdminOrderDetail } from "../../../actions/orders";
import { orderStatusLabel } from "@/lib/order-utils";
import Link from "next/link";

type Props = { params: Promise<{ id: string }> };

export default async function AdminOrderDetailPage({ params }: Props) {
  const session = await getAdminSession();
  if (!session) redirect("/dashboard");

  const { id } = await params;
  const order = await getAdminOrderDetail(id);

  if (!order) {
    return (
      <div>
        <p className="text-destructive">订单不存在</p>
        <Link href="/dashboard/orders" className="text-sm text-[#1890ff] hover:underline mt-2 inline-block">
          返回订单列表
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <Link
          href="/dashboard/orders"
          className="inline-flex h-8 items-center rounded-md px-3 text-xs hover:bg-accent hover:text-accent-foreground"
        >
          ← 返回订单列表
        </Link>
      </div>
      <h1 className="text-lg font-semibold text-[#000000d9]">订单详情</h1>

      <div className="mt-6 space-y-4 rounded-lg border border-[#f0f0f0] p-4">
        <div className="grid gap-2 text-sm sm:grid-cols-2">
          <div><span className="text-[#00000073]">订单号：</span>{order.orderNo}</div>
          <div><span className="text-[#00000073]">用户 ID：</span>{order.userId}</div>
          <div><span className="text-[#00000073]">总金额：</span>¥{order.totalAmount.toFixed(2)}</div>
          <div><span className="text-[#00000073]">下单时间：</span>{new Date(order.createdAt).toLocaleString("zh-CN")}</div>
          <div><span className="text-[#00000073]">状态：</span>{orderStatusLabel(order.status)}</div>
        </div>

        <div className="border-t border-[#f0f0f0] pt-4">
          <div className="font-medium text-[#000000d9] mb-2">商品明细</div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[#00000073]">
                <th className="p-2">商品名称</th>
                <th className="p-2">单价</th>
                <th className="p-2">数量</th>
                <th className="p-2">小计</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i} className="border-t border-[#f0f0f0]">
                  <td className="p-2">{item.productName}</td>
                  <td className="p-2">¥{item.price.toFixed(2)}</td>
                  <td className="p-2">{item.quantity}</td>
                  <td className="p-2">¥{item.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
