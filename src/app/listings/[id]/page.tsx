import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  CalendarDays,
  ChevronRight,
  Eye,
  Heart,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ListingCover } from "@/components/listing-cover";
import { ListingCard } from "@/components/listing-card";
import { FavoriteButton } from "@/components/favorite-button";
import { ContactCard } from "@/components/contact-card";
import { OwnerActions } from "@/components/owner-actions";
import { CommentSection, type CommentView } from "@/components/comment-section";
import { ViewTracker } from "@/components/view-tracker";
import {
  CONDITIONS,
  STATUSES,
  formatDate,
  formatPrice,
  parseTags,
  timeAgo,
} from "@/lib/constants";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const listing = await prisma.listing.findUnique({
    where: { id },
    select: { title: true, description: true, price: true },
  });
  if (!listing) return { title: "好物不存在" };
  return {
    title: `${listing.title} · ¥${listing.price}`,
    description: listing.description.slice(0, 90),
  };
}

export default async function ListingDetailPage({ params }: PageProps) {
  const { id } = await params;
  const viewer = await getCurrentUser();

  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      seller: {
        select: {
          id: true,
          name: true,
          avatar: true,
          campus: true,
          bio: true,
          createdAt: true,
          _count: { select: { listings: true } },
        },
      },
      category: true,
      _count: { select: { favorites: true, comments: true } },
    },
  });

  if (!listing) notFound();

  const [comments, favorite, similar] = await Promise.all([
    prisma.comment.findMany({
      where: { listingId: id, parentId: null },
      orderBy: { createdAt: "asc" },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        replies: {
          orderBy: { createdAt: "asc" },
          include: {
            author: { select: { id: true, name: true, avatar: true } },
          },
        },
      },
    }),
    viewer
      ? prisma.favorite.findUnique({
          where: {
            userId_listingId: { userId: viewer.id, listingId: id },
          },
        })
      : null,
    prisma.listing.findMany({
      where: {
        categoryId: listing.categoryId,
        id: { not: id },
        status: { not: "SOLD" },
      },
      orderBy: { views: "desc" },
      take: 4,
      include: {
        seller: { select: { name: true, avatar: true } },
        category: { select: { name: true, emoji: true } },
        _count: { select: { favorites: true, comments: true } },
      },
    }),
  ]);

  const condition = CONDITIONS[listing.condition] ?? CONDITIONS.GOOD;
  const status = STATUSES[listing.status] ?? STATUSES.AVAILABLE;
  const tags = parseTags(listing.tags);
  const isOwner = viewer?.id === listing.sellerId;
  const canManage = isOwner || viewer?.role === "ADMIN";
  const discount =
    listing.originalPrice && listing.originalPrice > listing.price
      ? Math.round((1 - listing.price / listing.originalPrice) * 100)
      : null;

  const commentViews: CommentView[] = comments.map((comment) => ({
    id: comment.id,
    content: comment.content,
    createdAt: comment.createdAt.toISOString(),
    author: comment.author,
    replies: comment.replies.map((reply) => ({
      id: reply.id,
      content: reply.content,
      createdAt: reply.createdAt.toISOString(),
      author: reply.author,
      replies: [],
    })),
  }));

  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-6 sm:pt-8">
      <ViewTracker listingId={listing.id} />

      <nav className="flex items-center gap-1.5 overflow-hidden text-xs text-muted">
        <Link href="/" className="shrink-0 transition-colors hover:text-brand">
          青禾集市
        </Link>
        <ChevronRight className="size-3 shrink-0 text-muted/50" />
        <Link
          href={`/?category=${listing.category.slug}`}
          className="shrink-0 transition-colors hover:text-brand"
        >
          {listing.category.name}
        </Link>
        <ChevronRight className="size-3 shrink-0 text-muted/50" />
        <span className="truncate text-ink-soft">{listing.title}</span>
      </nav>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0 space-y-5 lg:col-start-1 lg:row-start-1">
          <div className="surface-card relative overflow-hidden rounded-[2rem] p-3 sm:p-4">
            <ListingCover
              emoji={listing.emoji}
              gradient={listing.gradient}
              rounded="rounded-[1.5rem]"
              className="aspect-[4/3] w-full sm:aspect-[16/11]"
              emojiClassName="text-[7.5rem] sm:text-[11rem]"
            >
              <span
                className={`absolute left-4 top-4 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur ${condition.className}`}
              >
                {condition.label}
              </span>
              <span
                className={`absolute right-4 top-4 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur ${status.className}`}
              >
                <span className="size-1.5 rounded-full" style={{ background: status.dot }} />
                {status.label}
              </span>
              <span className="absolute bottom-4 left-4 rounded-full bg-white/55 px-3 py-1.5 text-xs font-medium text-ink-soft backdrop-blur-sm">
                {listing.category.emoji} {listing.category.name}
              </span>
              {listing.status === "SOLD" && (
                <span className="absolute bottom-4 right-4 rounded-full bg-ink/75 px-3 py-1.5 text-xs font-medium text-cream backdrop-blur">
                  已找到新主人
                </span>
              )}
            </ListingCover>

            {listing.status !== "AVAILABLE" && (
              <div
                className={`mx-1 mt-3 flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ${
                  listing.status === "SOLD"
                    ? "bg-[#eceae3] text-[#666b62]"
                    : "bg-[#f6efdc] text-[#7a6323]"
                }`}
              >
                <Sparkles className="size-4 shrink-0" />
                {listing.status === "SOLD"
                  ? "这件好物已经完成流转啦，去看看其他正在发芽的闲置吧。"
                  : "卖家已为它预留了新主人。你仍可以留言，若交易取消会按顺序联系。"}
              </div>
            )}
          </div>

          <article className="surface-card rounded-[1.8rem] p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-brand-soft px-2.5 py-1 font-medium text-brand-deep">
                {condition.short}
              </span>
              <span className="flex items-center gap-1 text-muted">
                <CalendarDays className="size-3.5" /> {formatDate(listing.createdAt)} 发布
              </span>
              <span className="flex items-center gap-1 text-muted">
                <Eye className="size-3.5" /> {listing.views} 次浏览
              </span>
              <span className="flex items-center gap-1 text-muted">
                <Heart className="size-3.5" /> {listing._count.favorites} 人收藏
              </span>
            </div>

            <h1 className="mt-3 font-serif text-2xl font-bold leading-snug tracking-tight sm:text-[2rem]">
              {listing.title}
            </h1>

            <div className="mt-4 flex items-baseline gap-2 border-b border-line/70 pb-5">
              <span className="font-serif text-lg font-semibold text-clay">¥</span>
              <span className="font-serif text-[2.6rem] font-bold leading-none text-clay">
                {formatPrice(listing.price)}
              </span>
              {listing.originalPrice ? (
                <>
                  <span className="text-sm text-muted line-through">
                    原价 ¥{formatPrice(listing.originalPrice)}
                  </span>
                  {discount ? (
                    <span className="rounded-full bg-clay/10 px-2 py-0.5 text-[0.7rem] font-medium text-clay">
                      省 {discount}%
                    </span>
                  ) : null}
                </>
              ) : null}
            </div>

            <div className="mt-5">
              <h2 className="text-xs font-semibold tracking-[0.18em] text-muted">
                物品描述
              </h2>
              <div className="prose-cn mt-3 whitespace-pre-line text-[0.92rem] leading-8 text-ink-soft">
                {listing.description}
              </div>
            </div>

            {tags.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Tag className="size-3.5 text-muted" />
                {tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/?q=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-line bg-white/60 px-2.5 py-1 text-xs text-ink-soft transition-colors hover:border-brand/40 hover:text-brand"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl bg-paper/70 px-4 py-3 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5 text-brand" />
                面交地点：{listing.campus || "双方协商"}
              </span>
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-brand" />
                建议当面验货后再交易
              </span>
            </div>
          </article>

        </div>

        {/* 侧栏：桌面端置右，移动端紧跟物品信息之后 */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div className="surface-card rounded-[1.8rem] p-5">
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif text-base font-semibold text-clay">¥</span>
              <span className="font-serif text-4xl font-bold leading-none text-clay">
                {formatPrice(listing.price)}
              </span>
              {discount ? (
                <span className="ml-1 rounded-full bg-clay/10 px-2 py-0.5 text-[0.7rem] font-medium text-clay">
                  -{discount}%
                </span>
              ) : null}
            </div>
            <p className="mt-2 text-xs text-muted">
              {listing.status === "AVAILABLE"
                ? "价格可由双方友好协商"
                : listing.status === "RESERVED"
                  ? "当前已被预订，可留言排队"
                  : "已完成交易，仅作展示"}
            </p>

            <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
              <FavoriteButton
                listingId={listing.id}
                initialFavorited={Boolean(favorite)}
                initialCount={listing._count.favorites}
                loggedIn={Boolean(viewer)}
                size="lg"
              />
              <Link
                href="#comments"
                className="inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-brand px-4 text-sm font-medium text-cream transition-colors hover:bg-brand-deep"
              >
                <MessageCircle className="size-4" />
                留言
              </Link>
            </div>

            <div className="mt-3">
              <ContactCard
                contact={viewer ? listing.contact : null}
                loggedIn={Boolean(viewer)}
                listingId={listing.id}
                sellerName={listing.seller.name}
              />
            </div>

            {canManage && (
              <div className="mt-3">
                <OwnerActions listingId={listing.id} currentStatus={listing.status} />
              </div>
            )}

            <div className="mt-5 border-t border-line/70 pt-4">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-brand-soft text-xl">
                  {listing.seller.avatar}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold">{listing.seller.name}</p>
                    <span className="rounded-full bg-brand-soft px-1.5 py-0.5 text-[0.55rem] text-brand-deep">
                      卖家
                    </span>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-[0.68rem] text-muted">
                    <MapPin className="size-3" />
                    {listing.seller.campus}
                  </p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-paper/70 py-2.5 text-center">
                <div>
                  <p className="font-serif text-base font-bold">{listing.seller._count.listings}</p>
                  <p className="text-[0.6rem] text-muted">发布</p>
                </div>
                <div className="border-x border-line/70">
                  <p className="font-serif text-base font-bold">
                    {formatDate(listing.seller.createdAt).slice(0, 7)}
                  </p>
                  <p className="text-[0.6rem] text-muted">加入</p>
                </div>
                <div>
                  <p className="flex items-center justify-center gap-0.5 font-serif text-base font-bold">
                    <Store className="size-3" />
                    校内
                  </p>
                  <p className="text-[0.6rem] text-muted">交易</p>
                </div>
              </div>
              {listing.seller.bio && (
                <p className="mt-3 rounded-xl bg-white/50 px-3 py-2 text-[0.7rem] leading-5 text-muted">
                  “{listing.seller.bio}”
                </p>
              )}
            </div>
          </div>

          <div className="rounded-[1.6rem] border border-dashed border-brand/20 bg-brand-soft/25 p-5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-deep">
              <ShieldCheck className="size-3.5" /> 安全交易小贴士
            </p>
            <ul className="mt-2.5 space-y-1.5 text-[0.72rem] leading-5 text-ink-soft/80">
              <li>· 优先选择校内公共场所面交</li>
              <li>· 电子产品建议当场开机验机</li>
              <li>· 不提前转账、不扫陌生二维码</li>
            </ul>
          </div>

          <p className="px-1 text-center text-[0.65rem] text-muted/70">
            发布于 {timeAgo(listing.createdAt)} · 浏览 {listing.views} 次
          </p>
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <CommentSection
            listingId={listing.id}
            comments={commentViews}
            viewer={viewer}
            sellerId={listing.sellerId}
          />
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[0.68rem] font-semibold tracking-[0.24em] text-brand">
                YOU MAY ALSO LIKE
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold">同分类的好物</h2>
            </div>
            <Link
              href={`/?category=${listing.category.slug}`}
              className="flex items-center gap-1 text-xs text-muted hover:text-brand"
            >
              查看更多 <ChevronRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {similar.map((item, index) => (
              <ListingCard key={item.id} listing={item} index={index} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
