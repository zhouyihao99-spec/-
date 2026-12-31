import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "傲雷信息收集平台",
  description: "收集、核对并保存傲雷科技集团的公开信息。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="shell">
          <header className="topbar">
            <div className="brand">
              <small>OLIGHT INTEL</small>
              <h1>傲雷信息收集平台</h1>
            </div>
            <nav className="nav">
              <Link href="/">总览</Link>
              <Link href="/records">信息库</Link>
              <Link href="/collect">采集</Link>
              <Link href="/sources">来源</Link>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
