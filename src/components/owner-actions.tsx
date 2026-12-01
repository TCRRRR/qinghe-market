"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { STATUSES } from "@/lib/constants";
import { cn } from "@/lib/cn";

export function OwnerActions({
  listingId,
  currentStatus,
}: {
  listingId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [pending, setPending] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function updateStatus(next: string) {
    if (next === status || pending) return;
    setPending(next);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "更新失败");
      setStatus(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "更新失败");
    } finally {
      setPending(null);
    }
  }

  async function remove() {
    if (!window.confirm("确定要删除这件闲置吗？相关留言和收藏也会一起删除。")) {
      return;
    }
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "删除失败");
      }
      router.push("/me?tab=listings");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
      setDeleting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-white/50 p-3.5">
      <p className="text-[0.68rem] tracking-wide text-muted">管理这件闲置</p>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {Object.entries(STATUSES).map(([key, item]) => (
          <button
            key={key}
            type="button"
            onClick={() => updateStatus(key)}
            disabled={Boolean(pending)}
            className={cn(
              "flex items-center justify-center gap-1 rounded-xl border px-1 py-2 text-xs font-medium transition-colors disabled:opacity-60",
              status === key
                ? "border-brand bg-brand-soft text-brand-deep"
                : "border-line bg-cream text-ink-soft hover:border-brand/40",
            )}
          >
            {pending === key ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <span className="size-1.5 rounded-full" style={{ background: item.dot }} />
            )}
            {item.label}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={remove}
        disabled={deleting}
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs text-clay/90 transition-colors hover:bg-clay/10 disabled:opacity-60"
      >
        {deleting ? <Loader2 className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
        {deleting ? "正在删除…" : "删除这件闲置"}
      </button>
      {error && <p className="mt-2 text-center text-[0.68rem] text-clay">{error}</p>}
    </div>
  );
}
