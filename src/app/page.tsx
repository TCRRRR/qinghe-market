import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  Eye,
  HeartHandshake,
  Leaf,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ListingCard } from "@/components/listing-card";
import { ListingCover } from "@/components/listing-cover";
import { FilterBar } from "@/components/filter-bar";
import { SearchBar } from "@/components/search-bar";
import { Pagination } from "@/components/pagination";
import { EmptyState } from "@/components/empty-state";
import { PAGE_SIZE, SORTS, formatPrice } from "@/lib/constants";
import type { Prisma } from "@prisma/client";

export const metadata: Metadata = {
  title: "青禾集市 · 让闲置，再发芽",
};

type SearchParams = Promise<{
  q?: string;
  category?: string;
  sort?: string;
  page?: string;
}>;

export default async function HomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 60);
  const categorySlug = params.category ?? "";
  const sort = SORTS.some((item) => item.value === params.sort)
    ? (params.sort as string)
    : "newest";
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.ListingWhereInput = {
    status: { not: "SOLD" },
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { description: { contains: q } },
            { tags: { contains: q } },
          ],
        }
      : {}),
  };

  const orderBy: Prisma.ListingOrderByWithRelationInput =
    sort === "popular"
      ? { views: "desc" }
      : sort === "price-asc"
        ? { price: "asc" }
        : sort === "price-desc"
          ? { price: "desc" }
          : { createdAt: "desc" };

  const [
    categories,
    total,
    listings,
    featured,
    availableCount,
    soldCount,
    memberCount,
    viewsAgg,
  ] = await Promise.all([
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
    prisma.listing.count({ where }),
    prisma.listing.findMany({
      where,
      orderBy: [{ status: "asc" }, orderBy],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        seller: { select: { name: true, avatar: true } },
        category: { select: { name: true, emoji: true } },
        _count: { select: { favorites: true, comments: true } },
      },
    }),
    prisma.listing.findMany({
      where: { status: "AVAILABLE" },
      orderBy: { views: "desc" },
      take: 3,
      include: {
        seller: { select: { name: true, avatar: true } },
        category: { select: { name: true, emoji: true } },
      },
    }),
    prisma.listing.count({ where: { status: "AVAILABLE" } }),
    prisma.listing.count({ where: { status: "SOLD" } }),
    prisma.user.count(),
    prisma.listing.aggregate({ _sum: { views: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeCategory = categories.find((item) => item.slug === categorySlug);
  const heading = q
    ? `“${q}” 的搜索结果`
    : activeCategory
      ? `${activeCategory.emoji} ${activeCategory.name}`
      : "正在流转的好物";
  const viewer = await getCurrentUser();

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="paper-texture relative overflow-hidden border-b border-line/60">
        <div className="pointer-events-none absolute -left-24 top-20 size-72 rounded-full bg-brand-soft/50 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-0 size-80 rounded-full bg-amber/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-14 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center lg:pb-24 lg:pt-20">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white/60 py-1.5 pl-2 pr-3.5 text-xs text-brand-deep backdrop-blur">
              <span className="grid size-5 place-items-center rounded-full bg-brand text-[0.6rem] text-cream">
                <Leaf className="size-3" />
              </span>
              青禾大学 · 校园闲置社区
              <span className="ml-0.5 flex items-center gap-1 text-[0.65rem] text-muted">
                <span className="size-1.5 animate-pulse rounded-full bg-[#4f9468]" />
                同学们正在交易
              </span>
            </span>

            <h1 className="mt-7 font-serif text-[2.8rem] font-bold leading-[1.16] tracking-tight text-ink sm:text-[3.9rem]">
              让闲置，
              <span className="relative inline-block text-brand">
                再发芽
                <svg
                  className="absolute -bottom-2 left-0 w-full text-amber/70"
                  viewBox="0 0 220 14"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <path
                    d="M4 10C52 3.5 142 2.5 216 7.5"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              。
            </h1>

            <p className="mt-6 max-w-md text-[0.95rem] leading-7 text-ink-soft">
              毕业季带不走的台灯、只用过一学期的教材、想换新的耳机……
              <br className="hidden sm:block" />
              在这里，它们会遇到刚好需要的同学。
            </p>

            <div className="mt-7 max-w-xl">
              <SearchBar defaultValue={q} category={categorySlug} sort={sort} />
            </div>

            <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5 sm:flex sm:flex-wrap sm:items-center sm:gap-x-8">
              {[
                { label: "在售好物", value: availableCount, icon: Package },
                { label: "注册同学", value: memberCount, icon: Users },
                { label: "累计浏览", value: viewsAgg._sum.views ?? 0, icon: Eye },
                { label: "完成流转", value: soldCount, icon: HeartHandshake },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-xl border border-line bg-white/60 text-brand">
                    <stat.icon className="size-3.5" />
                  </span>
                  <div>
                    <dd className="font-serif text-xl font-bold leading-none tabular-nums">
                      {stat.value.toLocaleString("zh-CN")}
                    </dd>
                    <dt className="mt-1 text-[0.65rem] tracking-wide text-muted">{stat.label}</dt>
                  </div>
                </div>
              ))}
            </dl>
          </div>

          {/* 封面拼贴：用真实置顶好物做展示 */}
          <div className="relative hidden h-[430px] w-full lg:block">
            <div className="absolute right-8 top-1/2 size-[330px] -translate-y-1/2 rounded-full border border-dashed border-brand/20" />
            <div className="absolute right-20 top-1/2 size-[260px] -translate-y-1/2 rounded-full bg-white/35 blur-2xl" />

            {featured[0] && (
              <Link
                href={`/listings/${featured[0].id}`}
                className="group absolute left-0 top-12 z-20 w-[252px] -rotate-[4deg] rounded-[1.7rem] border border-white/80 bg-cream/95 p-2.5 shadow-[0_30px_60px_-28px_rgba(29,42,35,0.55)] backdrop-blur transition-transform duration-500 hover:rotate-0 hover:scale-[1.02]"
              >
                <ListingCover
                  emoji={featured[0].emoji}
                  gradient={featured[0].gradient}
                  className="aspect-[4/3] w-full"
                >
                  <span className="absolute bottom-2 left-2 rounded-full bg-white/60 px-2 py-0.5 text-[0.6rem] font-medium text-ink-soft backdrop-blur">
                    {featured[0].category.emoji} {featured[0].category.name}
                  </span>
                </ListingCover>
                <div className="px-1.5 pb-1.5 pt-3">
                  <p className="line-clamp-2 min-h-10 text-[0.82rem] font-medium leading-5 text-ink">
                    {featured[0].title}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="font-serif text-xl font-bold text-clay">
                      ¥{formatPrice(featured[0].price)}
                    </span>
                    <span className="flex items-center gap-1 text-[0.6rem] text-muted">
                      <span className="grid size-4 place-items-center rounded-full bg-brand-soft text-[0.55rem]">
                        {featured[0].seller.avatar}
                      </span>
                      {featured[0].seller.name}
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {featured[1] && (
              <Link
                href={`/listings/${featured[1].id}`}
                className="group absolute right-0 top-0 z-10 w-[160px] rotate-[7deg] rounded-[1.5rem] border border-white/80 bg-cream/95 p-2 shadow-[0_24px_50px_-30px_rgba(29,42,35,0.5)] transition-transform duration-500 hover:rotate-0"
              >
                <ListingCover
                  emoji={featured[1].emoji}
                  gradient={featured[1].gradient}
                  className="aspect-square w-full"
                  rounded="rounded-[1.1rem]"
                  emojiClassName="text-[3rem]"
                />
                <div className="px-1 pb-0.5 pt-2">
                  <p className="line-clamp-2 text-[0.68rem] leading-4 text-ink">
                    {featured[1].title}
                  </p>
                  <p className="mt-1 font-serif text-sm font-bold text-clay">
                    ¥{formatPrice(featured[1].price)}
                  </p>
                </div>
              </Link>
            )}

            {featured[2] && (
              <Link
                href={`/listings/${featured[2].id}`}
                className="group absolute bottom-3 left-0 z-30 flex w-[240px] -rotate-[2deg] items-center gap-2.5 rounded-2xl border border-white/80 bg-cream/95 p-2 shadow-[0_18px_40px_-24px_rgba(29,42,35,0.5)] transition-transform duration-500 hover:rotate-0"
              >
                <ListingCover
                  emoji={featured[2].emoji}
                  gradient={featured[2].gradient}
                  className="size-12 shrink-0"
                  rounded="rounded-xl"
                  emojiClassName="text-2xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[0.7rem] font-medium text-ink">
                    {featured[2].title}
                  </p>
                  <p className="mt-0.5 font-serif text-sm font-bold text-clay">
                    ¥{formatPrice(featured[2].price)}
                  </p>
                </div>
                <span className="shrink-0 pr-1 text-[0.58rem] text-muted transition-colors group-hover:text-brand">
                  看看 →
                </span>
              </Link>
            )}

            <div className="absolute -left-1 top-0 z-40 flex items-center gap-1.5 rounded-full border border-line bg-cream px-3 py-1.5 text-[0.65rem] font-medium text-ink-soft shadow-sm">
              <Sparkles className="size-3 text-amber" />
              今日已有 {availableCount} 件好物在等新主人
            </div>

            <div className="absolute bottom-0 right-0 z-40 flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-2 text-[0.65rem] font-medium text-cream shadow-lg">
              <MapPin className="size-3" />
              隔壁宿舍 · 步行 5 分钟
            </div>
          </div>
        </div>
      </section>

      {/* ── 好物列表 ─────────────────────────────────────── */}
      <section id="listings" className="mx-auto max-w-6xl px-5 pt-14 sm:pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.24em] text-brand">
              <span className="h-px w-6 bg-brand/50" /> MARKETPLACE
            </p>
            <h2 className="mt-2.5 font-serif text-[1.9rem] font-bold tracking-tight sm:text-[2.2rem]">
              {heading}
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              {q || activeCategory
                ? `找到 ${total} 件相关好物`
                : "每一件都来自隔壁宿舍 · 支持当面验货"}
            </p>
          </div>
          <Link
            href="/publish"
            className="group hidden items-center gap-1.5 rounded-full border border-line bg-cream px-4 py-2.5 text-sm text-ink-soft transition-colors hover:border-brand/40 hover:text-brand sm:inline-flex"
          >
            我也要发布
            <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-6">
          <FilterBar
            categories={categories}
            activeCategory={categorySlug}
            activeSort={sort}
          />
        </div>

        {listings.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title={q ? "没有找到相关闲置" : "这个分类还空着"}
              description={
                q
                  ? "换个关键词试试，或者把求购信息发到留言区。"
                  : "成为第一个在这里发布好物的人吧。"
              }
              action={{ href: "/publish", label: "发布一件闲置" }}
            />
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {listings.map((listing, index) => (
              <ListingCard key={listing.id} listing={listing} index={index} />
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          params={{ q, category: categorySlug, sort }}
        />
      </section>

      {/* ── 流转三步 ─────────────────────────────────────── */}
      <section className="mt-24 border-y border-line/70 bg-[#efeade]">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[0.68rem] font-semibold tracking-[0.24em] text-brand">
                HOW IT WORKS
              </p>
              <h2 className="mt-2.5 font-serif text-[1.9rem] font-bold sm:text-[2.2rem]">
                三步，让好物继续被喜欢
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-muted">
              没有复杂的流程和平台费，像在宿舍楼下递个东西一样简单。
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                no: "01",
                emoji: "🌱",
                title: "拍下它，写个故事",
                desc: "选一个图标和配色，写清成色、配件和面交地点，30 秒就能发布。",
              },
              {
                no: "02",
                emoji: "💬",
                title: "聊聊，确认眼神",
                desc: "同学会在留言区问细节，也可以登录后查看微信 / QQ，约好时间地点。",
              },
              {
                no: "03",
                emoji: "🤝",
                title: "当面验货，完成流转",
                desc: "在图书馆或食堂见面，确认无误再交易。卖家标记「已售出」，故事继续。",
              },
            ].map((step) => (
              <div
                key={step.no}
                className="group relative overflow-hidden rounded-[1.7rem] border border-line bg-cream p-6 transition-colors hover:border-brand/30"
              >
                <span className="absolute right-4 top-3 font-serif text-[3.5rem] font-bold leading-none text-brand/10">
                  {step.no}
                </span>
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft/70 text-2xl transition-transform duration-500 group-hover:-rotate-6">
                  {step.emoji}
                </span>
                <h3 className="mt-5 font-serif text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 pt-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand px-7 py-12 text-cream sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-10 -top-16 size-64 rounded-full bg-[#2f7a58]/60 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 size-72 rounded-full bg-[#173f2f]/70 blur-3xl" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "radial-gradient(#f5f1e6 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="flex items-center gap-2 text-[0.68rem] tracking-[0.24em] text-cream/60">
                <Leaf className="size-3.5" /> GIVE IT A SECOND LIFE
              </p>
              <h2 className="mt-3 font-serif text-3xl font-bold leading-snug sm:text-[2.5rem]">
                你的闲置，
                <br className="sm:hidden" />
                可能在等一个刚好需要它的人。
              </h2>
              <p className="mt-4 text-sm leading-7 text-cream/70">
                整理一下宿舍，把用不上的好物交出来。它会在另一位同学的生活里，继续发光。
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Link
                href="/publish"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-cream px-6 py-3.5 text-sm font-medium text-brand-deep transition-all hover:gap-3 hover:bg-white"
              >
                发布一件闲置
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href={viewer ? "/me" : "/register"}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-cream/25 px-6 py-3.5 text-sm text-cream/90 transition-colors hover:bg-cream/10"
              >
                {viewer ? "去个人中心" : "加入青禾集市"}
              </Link>
            </div>
          </div>

          <div className="relative mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-cream/15 pt-5 text-[0.7rem] text-cream/55">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" /> 校园邮箱注册
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="size-3.5" /> 校内当面交易
            </span>
            <span className="flex items-center gap-1.5">
              <HeartHandshake className="size-3.5" /> 零平台费
            </span>
            <span className="ml-auto hidden sm:block">青禾集市 · 让闲置再发芽</span>
          </div>
        </div>
      </section>
    </>
  );
}
