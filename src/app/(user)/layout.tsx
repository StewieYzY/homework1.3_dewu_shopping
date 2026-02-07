import { getSession } from "@/lib/auth";
import { LoginOverlay } from "./components/login-overlay";
import { BottomNav } from "./components/bottom-nav";

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  return (
    <>
      {children}
      {!session && <LoginOverlay />}
      <BottomNav />
    </>
  );
}
