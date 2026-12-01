import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Eye,
  Heart,
  MapPin,
  Package,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ListingCard } from "@/components/listing-card";
import { EmptyState } from "@/components/empty-state";
import { ProfileEditor } from "@/components/profile-editor";
import { formatDate } from "@/lib/constants";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "我的集市" };

export default async function MePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/me");

  const params = await searchParams;
  const tab = params.tab === "favorites" ? "favorites" : "listings";

  const [listings, favorites, aggregate] = await Promise.all([
    prisma.listing.findMany({
      where: { sellerId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        seller: { select: { name: true, avatar: true } },
        category: { select: { name: true, emoji: true } },
        _count: { select: { favorites: true, comments: true } },
      },
    }),
    prisma.favorite.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        listing: {
          include: {
            seller: { select: { name: true, avatar: true } },
            category: { select: { name: true, emoji: true } },
            _count: { select: { favorites: true, comments: true } },
          },
        },
      },
    }),
    prisma.listing.aggregate({
      where: { sellerId: user.id },
      _sum: { views: true },
      _count: { _all: true },
    }),
  ]);

  const soldCount = listings.filter((item) => item.status === "SOLD").length;
  const receivedFavorites = listings.reduce(
    (sum, item) => sum + item._count.favorites,
    0,
  );

  const tabs = [
    { key: "listings", label: "我的发布", count: listings.length },
    { key: "favorites", label: "我的收藏", count: favorites.length },
  ] as const;

  return (
    <div className="mx-auto max-w-6xl px-5 pb-8 pt-8">
      {/* 个人信息 */}
      <section className="paper-texture surface-card relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 size-52 rounded-full bg-brand-soft/60 blur-2xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid size-20 shrink-0 place-items-center rounded-[1.6rem] border border-white/80 bg-brand-soft text-4xl shadow-sm">
              {user.avatar}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl font-bold sm:text-3xl">{user.name}</h1>
                {user.role === "ADMIN" && (
                  <span className="rounded-full bg-brand px-2 py-0.5 text-[0.6rem] font-medium text-cream">
                    管理员
                  </span>
                )}
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
                <MapPin className="size-3.5" /> {user.campus}
              </p>
              <p className="mt-2 max-w-md text-sm leading-6 text-ink-soft/80">
                {user.bio || "还没有写简介，介绍一下自己吧。"}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 sm:items-end">
            <div className="flex items-center gap-2">
              <ProfileEditor
                user={{
                  name: user.name,
                  avatar: user.avatar,
                  campus: user.campus,
                  bio: user.bio,
                }}
              />
              <Link
                href="/publish"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-medium text-cream transition-colors hover:bg-brand-deep"
              >
                <Sparkles className="size-3.5" /> 发布闲置
              </Link>
            </div>
            <p className="flex items-center gap-1.5 text-[0.68rem] text-muted">
              <CalendarDays className="size-3.5" />
              {formatDate(user.createdAt)} 加入青禾
            </p>
          </div>
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-2 border-t border-line/70 pt-5 sm:grid-cols-4">
          {[
            { label: "发布过的闲置", value: aggregate._count._all, icon: Package },
            { label: "累计被浏览", value: aggregate._sum.views ?? 0, icon: Eye },
            { label: "收到的收藏", value: receivedFavorites, icon: Heart },
            { label: "已完成流转", value: soldCount, icon: TrendingUp },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3 rounded-2xl px-2 py-2">
              <span className="grid size-9 place-items-center rounded-xl bg-brand-soft/60 text-brand">
                <stat.icon className="size-4" />
              </span>
              <div>
                <p className="font-serif text-xl font-bold leading-none tabular-nums">
                  {stat.value.toLocaleString("zh-CN")}
                </p>
                <p className="mt-1 text-[0.65rem] text-muted">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 标签页 */}
      <div className="mt-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-full border border-line bg-cream p-1">
          {tabs.map((item) => (
            <Link
              key={item.key}
              href={`/me?tab=${item.key}`}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-4 py-2 text-sm transition-colors",
                tab === item.key
                  ? "bg-brand text-cream shadow-[0_8px_18px_-12px_rgba(22,61,45,0.9)]"
                  : "text-ink-soft hover:text-brand",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[0.6rem] tabular-nums",
                  tab === item.key ? "bg-cream/20 text-cream" : "bg-paper text-muted",
                )}
              >
                {item.count}
              </span>
            </Link>
          ))}
        </div>
        <p className="hidden text-xs text-muted sm:block">
          {tab === "listings" ? "在详情页可以修改在售状态或删除" : "收藏的好物被卖出后会保留记录"}
        </p>
      </div>

      <div className="mt-6">
        {tab === "listings" ? (
          listings.length === 0 ? (
            <EmptyState
              title="还没有发布过闲置"
              description="整理一下书桌和衣柜，说不定能凑出一笔小惊喜。"
              action={{ href: "/publish", label: "发布第一件闲置" }}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {listings.map((listing, index) => (
                <ListingCard key={listing.id} listing={listing} index={index} />
              ))}
            </div>
          )
        ) : favorites.length === 0 ? (
          <EmptyState
            title="收藏夹空空的"
            description="遇到喜欢的好物，点一下爱心就能收在这里，方便回来比较。"
            action={{ href: "/", label: "去逛逛集市" }}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {favorites.map(({ listing }, index) => (
              <ListingCard key={listing.id} listing={listing} index={index} />
            ))}
          </div>
        )}
      </div>

      {tab === "listings" && listings.length > 0 && (
        <div className="mt-10 flex flex-col items-center justify-between gap-3 rounded-2xl border border-dashed border-line bg-cream/60 px-5 py-4 text-sm text-muted sm:flex-row">
          <p>还有用不上的东西？让它们也去遇见新主人吧。</p>
          <Link
            href="/publish"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
          >
            继续发布 <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
