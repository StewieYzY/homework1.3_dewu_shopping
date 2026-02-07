import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const ADMIN_SESSION_COOKIE = "admin_session";
const ADMIN_SESSION_MAX_AGE = 7 * 24 * 60 * 60; // 7 天

export async function getAdminSession() {
  const cookieStore = await cookies();
  const adminId = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!adminId) return null;
  const admin = await prisma.admin.findUnique({
    where: { id: adminId },
    select: { id: true, username: true },
  });
  return admin ?? null;
}

export function getAdminSessionCookieName() {
  return ADMIN_SESSION_COOKIE;
}

export function getAdminSessionMaxAge() {
  return ADMIN_SESSION_MAX_AGE;
}
