import { getAdminSession } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { getAdminUsers } from "../../actions/users";
import { AdminUsersList } from "../../components/admin-users-list";

type Props = {
  searchParams: Promise<{ page?: string; userId?: string; phone?: string }>;
};

export default async function AdminUsersPage({ searchParams }: Props) {
  const session = await getAdminSession();
  if (!session) redirect("/dashboard");

  const { page, userId, phone } = await searchParams;
  const pageNum = Math.max(1, parseInt(String(page || "1"), 10) || 1);

  const data = await getAdminUsers({
    page: pageNum,
    userId: userId ?? undefined,
    phone: phone ?? undefined,
  });

  return (
    <div>
      <h1 className="text-lg font-semibold text-[#000000d9]">用户管理</h1>
      <AdminUsersList
        initialData={data}
        initialUserId={userId ?? ""}
        initialPhone={phone ?? ""}
      />
    </div>
  );
}
