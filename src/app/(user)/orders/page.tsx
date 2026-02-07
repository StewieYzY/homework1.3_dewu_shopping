import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { OrdersView } from "../components/orders-view";
import { getOrdersPage } from "../actions/orders";

const PAGE_SIZE = 10;

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getSession();
  if (!session) redirect("/goods");

  const params = await searchParams;
  const page = Number(params.page) || 1;
  const status = typeof params.status === "string" ? params.status : "";

  const data = await getOrdersPage({
    page,
    status: status || undefined,
  });

  return (
    <OrdersView
      initialOrders={data.orders}
      totalCount={data.totalCount}
      pageSize={data.pageSize}
      currentStatus={status}
    />
  );
}
