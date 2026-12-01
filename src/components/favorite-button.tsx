"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export function FavoriteButton({
  listingId,
  initialFavorited,
  initialCount,
  loggedIn,
  size = "md",
}: {
  listingId: string;
  initialFavorited: boolean;
  initialCount: number;
  loggedIn: boolean;
  size?: "md" | "lg";
}) {
  const router = useRouter();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!loggedIn) {
      router.push(`/login?next=/listings/${listingId}`);
      return;
    }
    if (loading) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/listings/${listingId}/favorite`, {
        method: "POST",
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          router.push(`/login?next=/listings/${listingId}`);
          return;
        }
        throw new Error(result.error ?? "操作失败");
      }
      setFavorited(result.data.favorited);
      setCount(result.data.count);
    } catch {
      // 静默失败时可提示；这里保持轻量
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={favorited}
      aria-label={favorited ? "取消收藏" : "收藏"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl border font-medium transition-all",
        size === "lg" ? "h-12 px-4 text-sm" : "h-10 px-3 text-xs",
        favorited
          ? "border-clay/30 bg-clay/10 text-clay"
          : "border-line bg-cream text-ink-soft hover:border-clay/40 hover:text-clay",
      )}
    >
      {loading ? (
        <Loader2 className={cn("animate-spin", size === "lg" ? "size-5" : "size-4")} />
      ) : (
        <Heart
          className={cn(size === "lg" ? "size-5" : "size-4")}
          fill={favorited ? "currentColor" : "none"}
        />
      )}
      <span className="tabular-nums">{count}</span>
      <span className="hidden sm:inline">{favorited ? "已收藏" : "收藏"}</span>
    </button>
  );
}
