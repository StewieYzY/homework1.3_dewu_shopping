import { getAdminSession } from "@/lib/admin-auth";
import { AdminLoginForm } from "../components/admin-login-form";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLoginForm />;
  }

  const [orderCount, totalAmount, productCount, userCount] = await Promise.all([
    prisma.order.count(),
    prisma.order
      .aggregate({
        where: { status: { in: ["paid", "completed"] } },
        _sum: { totalAmount: true },
      })
      .then((r) => r._sum.totalAmount ?? 0),
    prisma.product.count(),
    prisma.user.count(),
  ]);

  return (
    <div>
      <h1 className="text-lg font-semibold text-[#000000d9]">工作台</h1>
      <p className="mt-1 text-sm text-[#00000073]">
        欢迎使用 ST 管理后台，以下是简要统计。
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[#f0f0f0] bg-[#fafafa] p-4">
          <div className="text-sm text-[#00000073]">累计订单数</div>
          <div className="mt-1 text-2xl font-semibold">{orderCount}</div>
        </div>
        <div className="rounded-lg border border-[#f0f0f0] bg-[#fafafa] p-4">
          <div className="text-sm text-[#00000073]">累计总金额（已支付/已完成）</div>
          <div className="mt-1 text-2xl font-semibold">¥{totalAmount.toFixed(2)}</div>
        </div>
        <div className="rounded-lg border border-[#f0f0f0] bg-[#fafafa] p-4">
          <div className="text-sm text-[#00000073]">商品数</div>
          <div className="mt-1 text-2xl font-semibold">{productCount}</div>
        </div>
        <div className="rounded-lg border border-[#f0f0f0] bg-[#fafafa] p-4">
          <div className="text-sm text-[#00000073]">用户数</div>
          <div className="mt-1 text-2xl font-semibold">{userCount}</div>
        </div>
      </div>
    </div>
  );
}
