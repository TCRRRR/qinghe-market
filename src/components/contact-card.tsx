"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Eye, EyeOff, LockKeyhole, MessageCircle } from "lucide-react";

export function ContactCard({
  contact,
  loggedIn,
  listingId,
  sellerName,
}: {
  contact: string | null;
  loggedIn: boolean;
  listingId: string;
  sellerName: string;
}) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (!contact) return;
    try {
      await navigator.clipboard.writeText(contact);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  if (!loggedIn) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white/50 p-3.5 text-center">
        <LockKeyhole className="mx-auto size-4 text-muted" />
        <p className="mt-1.5 text-xs leading-5 text-muted">
          登录后可查看卖家联系方式
        </p>
        <Link
          href={`/login?next=/listings/${listingId}`}
          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
        >
          去登录
        </Link>
      </div>
    );
  }

  if (!contact) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-white/50 p-3.5 text-center">
        <MessageCircle className="mx-auto size-4 text-muted" />
        <p className="mt-1.5 text-xs leading-5 text-muted">
          {sellerName}还没有留下联系方式，去下方留言问问吧。
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-white/60 p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.68rem] tracking-wide text-muted">卖家联系方式</p>
          <p className="mt-1 truncate font-mono text-sm font-medium text-ink">
            {revealed ? contact : "••••••••••••"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRevealed((value) => !value)}
          className="grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-cream text-ink-soft transition-colors hover:text-brand"
          aria-label={revealed ? "隐藏联系方式" : "显示联系方式"}
        >
          {revealed ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {revealed && (
        <button
          type="button"
          onClick={copy}
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-soft/70 py-2 text-xs font-medium text-brand-deep transition-colors hover:bg-brand-soft"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "已复制，去打个招呼吧" : "复制联系方式"}
        </button>
      )}
    </div>
  );
}
