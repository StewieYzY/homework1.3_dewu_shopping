import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const USER_ID_COOKIE = "user_id";
const SESSION_MAX_AGE = 24 * 60 * 60; // 24 hours

export async function getSession() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(USER_ID_COOKIE)?.value;
  if (!userId) return null;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, userUserId: true, phone: true, nickname: true, avatar: true },
  });
  return user ?? null;
}

export function getSessionCookieName() {
  return USER_ID_COOKIE;
}

export function getSessionMaxAge() {
  return SESSION_MAX_AGE;
}
