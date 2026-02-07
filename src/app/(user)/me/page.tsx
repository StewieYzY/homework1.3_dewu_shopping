import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { MeView } from "../components/me-view";

const MOCK_AVATAR = "https://placehold.co/80x80?text=头像";

export default async function MePage() {
  const session = await getSession();
  if (!session) redirect("/goods");

  return (
    <MeView
      nickname={session.nickname}
      avatar={session.avatar ?? MOCK_AVATAR}
    />
  );
}
