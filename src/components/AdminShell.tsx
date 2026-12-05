"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { getToken, setToken } from "@/lib/api";

const NAV = [
  { href: "/fabrics", label: "원단" },
  { href: "/inbounds", label: "입고" },
  { href: "/inquiries", label: "문의함" },
  { href: "/materials", label: "소재" },
  { href: "/content", label: "사이트 문구" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getToken()) router.replace("/login");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    else setReady(true);
  }, [router]);

  if (!ready) return null;

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-6 overflow-x-auto px-4 py-3">
          <span className="font-bold whitespace-nowrap">익한무역 관리자</span>
          <nav className="flex gap-4 text-sm">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={`whitespace-nowrap ${pathname.startsWith(n.href) ? "font-semibold" : "text-neutral-500"}`}>
                {n.label}
              </Link>
            ))}
          </nav>
          <button
            className="ml-auto text-sm whitespace-nowrap text-neutral-500"
            onClick={() => {
              setToken(null);
              router.replace("/login");
            }}
          >
            로그아웃
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
