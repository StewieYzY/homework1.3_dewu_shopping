"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import * as bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  getAdminSessionCookieName,
  getAdminSessionMaxAge,
} from "@/lib/admin-auth";

export type AdminLoginResult = { error?: string };

export async function adminLogin(
  username: string,
  password: string,
  remember?: boolean
): Promise<AdminLoginResult> {
  const trimmedUsername = username.trim();
  const trimmedPassword = password.trim();
  if (!trimmedUsername) {
    return { error: "账号不能为空" };
  }
  if (!trimmedPassword) {
    return { error: "密码不能为空" };
  }

  const admin = await prisma.admin.findUnique({
    where: { username: trimmedUsername },
  });
  if (!admin) {
    return { error: "账号或密码错误" };
  }
  const match = await bcrypt.compare(trimmedPassword, admin.password);
  if (!match) {
    return { error: "账号或密码错误" };
  }

  const cookieStore = await cookies();
  cookieStore.set(getAdminSessionCookieName(), admin.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: remember ? getAdminSessionMaxAge() : 24 * 60 * 60,
    path: "/",
  });

  redirect("/dashboard");
}

export async function adminLogout() {
  const cookieStore = await cookies();
  cookieStore.delete(getAdminSessionCookieName());
  redirect("/dashboard");
}
