import Link from "next/link";
import { Eye, Heart, MapPin } from "lucide-react";
import { ListingCover } from "@/components/listing-cover";
import {
  CONDITIONS,
  STATUSES,
  formatPrice,
  timeAgo,
} from "@/lib/constants";
import { cn } from "@/lib/cn";

export type ListingCardData = {
  id: string;
  title: string;
  price: number;
  originalPrice: number | null;
  condition: string;
  status: string;
  emoji: string;
  gradient: number;
  views: number;
  createdAt: Date | string;
  campus: string;
  category: { name: string; emoji: string };
  seller: { name: string; avatar: string };
  _count?: { favorites: number; comments: number };
};

export function ListingCard({
  listing,
  index = 0,
}: {
  listing: ListingCardData;
  index?: number;
}) {
  const condition = CONDITIONS[listing.condition] ?? CONDITIONS.GOOD;
  const status = STATUSES[listing.status] ?? STATUSES.AVAILABLE;
  const isSold = listing.status === "SOLD";

  return (
    <Link
      href={`/listings/${listing.id}`}
      className={cn(
        "group surface-card card-lift flex flex-col overflow-hidden rounded-[1.7rem] p-2.5",
        isSold && "opacity-80",
      )}
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <ListingCover
        emoji={listing.emoji}
        gradient={listing.gradient}
        className="aspect-[4/3] w-full"
      >
        <span
          className={cn(
            "absolute left-2.5 top-2.5 rounded-full border px-2 py-1 text-[0.68rem] font-medium backdrop-blur",
            condition.className,
          )}
        >
          {condition.short}
        </span>
        {listing.status !== "AVAILABLE" && (
          <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-ink/80 px-2 py-1 text-[0.68rem] font-medium text-cream backdrop-blur">
            <span className="size-1.5 rounded-full" style={{ background: status.dot }} />
            {status.label}
          </span>
        )}
        <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/55 px-2 py-1 text-[0.65rem] font-medium text-ink-soft backdrop-blur-sm">
          {listing.category.emoji} {listing.category.name}
        </span>
      </ListingCover>

      <div className="flex flex-1 flex-col px-2 pb-1.5 pt-3.5">
        <h3 className="line-clamp-2 text-[0.97rem] font-medium leading-6 tracking-tight text-ink transition-colors group-hover:text-brand">
          {listing.title}
        </h3>

        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="font-serif text-[0.95rem] font-semibold text-clay">¥</span>
          <span className="font-serif text-[1.55rem] font-bold leading-none text-clay">
            {formatPrice(listing.price)}
          </span>
          {listing.originalPrice ? (
            <span className="text-xs text-muted/80 line-through">
              ¥{formatPrice(listing.originalPrice)}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/70 pt-2.5 text-[0.7rem] text-muted">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-soft text-[0.7rem]">
              {listing.seller.avatar}
            </span>
            <span className="truncate">{listing.seller.name}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2.5">
            <span className="flex items-center gap-0.5">
              <Eye className="size-3" />
              {listing.views}
            </span>
            <span className="flex items-center gap-0.5">
              <Heart className="size-3" />
              {listing._count?.favorites ?? 0}
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}
