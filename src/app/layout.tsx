import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: {
    default: "青禾集市 · 让闲置，再发芽",
    template: "%s · 青禾集市",
  },
  description:
    "青禾集市是面向大学校园的闲置交易社区：发布、搜索、收藏、留言，让每一件用不上的好物在隔壁宿舍重新发芽。",
  keywords: ["校园二手", "闲置交易", "大学生", "青禾集市", "Next.js"],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-paper text-ink antialiased">
        <Navbar
          user={
            user
              ? {
                  id: user.id,
                  name: user.name,
                  avatar: user.avatar,
                  role: user.role,
                }
              : null
          }
        />
        <main className="relative">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
