import { getAdminSession } from "@/lib/admin-auth";
import { AdminLayoutShell } from "./components/admin-layout-shell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  return (
    <AdminLayoutShell session={session}>
      {children}
    </AdminLayoutShell>
  );
}
