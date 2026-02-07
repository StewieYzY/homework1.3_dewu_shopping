"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionCookieName, getSessionMaxAge } from "@/lib/auth";

const FIXED_CODE = "123456";
const PHONE_REGEX = /^1\d{10}$/;

function randomNickname() {
  return "用户" + Math.random().toString(36).slice(2, 8);
}

function randomUserUserId() {
  return "user_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export type LoginResult = { error?: string };

export async function login(phone: string, code: string): Promise<LoginResult> {
  const trimmedPhone = phone.trim();
  if (!trimmedPhone) {
    return { error: "手机号不能为空" };
  }
  if (!code.trim()) {
    return { error: "验证码不能为空" };
  }
  if (!PHONE_REGEX.test(trimmedPhone)) {
    return { error: "请输入有效的手机号" };
  }
  if (code !== FIXED_CODE) {
    return { error: "验证码错误，请重新输入" };
  }

  let user = await prisma.user.findUnique({ where: { phone: trimmedPhone } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        phone: trimmedPhone,
        nickname: randomNickname(),
        userUserId: randomUserUserId(),
      },
    });
  }

  const cookieStore = await cookies();
  cookieStore.set(getSessionCookieName(), user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: getSessionMaxAge(),
    path: "/",
  });

  redirect("/goods");
}
