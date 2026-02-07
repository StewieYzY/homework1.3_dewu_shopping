"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { login } from "../actions/auth";

const PHONE_REGEX = /^1\d{10}$/;

export function LoginOverlay() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const codeInputRef = useRef<HTMLInputElement>(null);

  const phoneValid = PHONE_REGEX.test(phone.trim());

  function handleGetCode() {
    if (!phoneValid) return;
    setError("");
    setCodeSent(true);
    codeInputRef.current?.focus();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!codeSent) return;
    setError("");
    setPending(true);
    try {
      const result = await login(phone.trim(), code.trim());
      if (result?.error) {
        setError(result.error);
        setPending(false);
        return;
      }
      router.refresh();
    } catch {
      setPending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white">
      <div className="flex flex-1 flex-col px-5 pt-12 pb-8 sm:mx-auto sm:max-w-sm sm:pt-20">
        <div className="mb-1 flex items-center justify-between">
          <button
            type="button"
            aria-label="关闭"
            className="rounded-full p-2 -ml-2 text-neutral-500 hover:bg-neutral-100"
            onClick={() => {}}
          >
            <X className="h-5 w-5" />
          </button>
          <span className="text-sm text-neutral-400">遇到问题</span>
        </div>

        <h1 className="mt-8 text-2xl font-bold text-black">手机号登录</h1>
        <p className="mt-2 text-sm text-neutral-500">未注册手机号将自动注册</p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
          <div>
            <div className="flex items-center border-b border-neutral-200 py-3">
              <span className="flex items-center gap-1 text-neutral-700">
                +86
                <ChevronDown className="h-4 w-4 text-neutral-400" />
              </span>
              <Input
                type="tel"
                inputMode="numeric"
                maxLength={11}
                placeholder="手机号"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, ""));
                  setError("");
                }}
                className="ml-3 flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0"
              />
            </div>
          </div>

          {!codeSent ? (
            <Button
              type="button"
              onClick={handleGetCode}
              className="w-full bg-[#7DD3FC] text-white hover:bg-[#7DD3FC]/90"
              disabled={!phoneValid}
            >
              获取验证码
            </Button>
          ) : (
            <>
              <div>
                <div className="flex items-center gap-2 border-b border-neutral-200 py-3">
                  <Input
                    ref={codeInputRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="请输入验证码"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                      setError("");
                    }}
                    className="flex-1 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0"
                  />
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-500">{error}</p>
              )}

              <p className="flex items-start gap-2 text-xs text-neutral-500">
                <span className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded-full border border-neutral-300" />
                已阅读并同意《用户协议》《隐私政策》《买家须知》
              </p>

              <Button
                type="submit"
                disabled={pending || !code.trim()}
                className="w-full bg-[#FF1801] text-white hover:bg-[#FF1801]/90"
              >
                {pending ? "登录中…" : "登录"}
              </Button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
