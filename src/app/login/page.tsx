"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { login } from "@/lib/api";
import { Button, Field, inputCls } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(form: FormData) {
    setPending(true);
    setError(null);
    try {
      await login(String(form.get("email")), String(form.get("password")));
      router.replace("/fabrics");
    } catch {
      setError("이메일 또는 비밀번호가 맞지 않습니다.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <form action={onSubmit} className="grid w-full max-w-sm gap-4 rounded-xl border border-neutral-200 bg-white p-8">
        <h1 className="text-lg font-bold">익한무역 관리자</h1>
        <Field label="이메일">
          <input name="email" type="email" required className={inputCls} />
        </Field>
        <Field label="비밀번호">
          <input name="password" type="password" required className={inputCls} />
        </Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button disabled={pending}>{pending ? "로그인 중..." : "로그인"}</Button>
      </form>
    </div>
  );
}
