"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AdminHeader } from "./admin-header";
import { AdminSidebar } from "./admin-sidebar";

type Session = { id: string; username: string } | null;

export function AdminLayoutShell({
  session,
  children,
}: {
  session: Session;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (session === null && pathname !== "/dashboard") {
      router.replace("/dashboard");
    }
  }, [session, pathname, router]);

  if (session === null) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-[#f5f5f5]">
      <AdminSidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <AdminHeader username={session.username} />
        <main className="flex-1 p-6 bg-white rounded-tl-lg overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
