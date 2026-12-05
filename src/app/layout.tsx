import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "익한무역 관리자",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="text-neutral-900 antialiased">{children}</body>
    </html>
  );
}
