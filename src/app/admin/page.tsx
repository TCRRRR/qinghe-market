import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldAlert, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboard } from "@/components/admin-dashboard";

export const metadata: Metadata = { title: "管理后台" };

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");

  if (user.role !== "ADMIN") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg items-center px-5">
        <div className="surface-card w-full rounded-[2rem] p-8 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-clay/10 text-clay">
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="mt-5 font-serif text-2xl font-bold">这里是管理员区域</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            当前账号没有管理权限。如果你想体验后台功能，可以使用演示管理员账号登录：
            <br />
            <span className="font-mono text-xs text-ink-soft">admin@qinghe.edu / admin123</span>
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2.5 text-sm text-ink-soft"
            >
              <ArrowLeft className="size-3.5" /> 回集市
            </Link>
            <Link
              href="/login?next=/admin"
              className="rounded-full bg-brand px-4 py-2.5 text-sm font-medium text-cream"
            >
              切换账号
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [
    userCount,
    listingCount,
    availableCount,
    soldCount,
    favoriteCount,
    commentCount,
    viewsAgg,
    listings,
    users,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.listing.count(),
    prisma.listing.count({ where: { status: "AVAILABLE" } }),
    prisma.listing.count({ where: { status: "SOLD" } }),
    prisma.favorite.count(),
    prisma.comment.count(),
    prisma.listing.aggregate({ _sum: { views: true } }),
    prisma.listing.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        seller: { select: { name: true } },
        category: { select: { name: true } },
      },
    }),
    prisma.user.findMany({
      orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      take: 50,
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        role: true,
        createdAt: true,
        _count: { select: { listings: true } },
      },
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-8 pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.24em] text-brand">
            <ShieldCheck className="size-3.5" /> ADMIN CONSOLE
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-[2.4rem]">
            让集市健康地运转
          </h1>
          <p className="mt-2 text-sm text-muted">
            以 {user.name} 的身份管理闲置、用户和社区数据。
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-cream px-4 py-2 text-xs text-ink-soft transition-colors hover:text-brand"
        >
          <ArrowLeft className="size-3.5" /> 返回前台
        </Link>
      </div>

      <div className="mt-7">
        <AdminDashboard
          currentAdminId={user.id}
          stats={{
            users: userCount,
            listings: listingCount,
            available: availableCount,
            sold: soldCount,
            favorites: favoriteCount,
            comments: commentCount,
            views: viewsAgg._sum.views ?? 0,
          }}
          listings={listings.map((item) => ({
            id: item.id,
            title: item.title,
            emoji: item.emoji,
            price: item.price,
            status: item.status,
            views: item.views,
            createdAt: item.createdAt.toISOString(),
            seller: { name: item.seller.name },
            category: { name: item.category.name },
          }))}
          users={users.map((item) => ({
            id: item.id,
            name: item.name,
            email: item.email,
            avatar: item.avatar,
            role: item.role,
            createdAt: item.createdAt.toISOString(),
            _count: { listings: item._count.listings },
          }))}
        />
      </div>
    </div>
  );
}
