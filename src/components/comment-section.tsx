"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CornerDownRight, Loader2, MessageCircle, Send, Trash2 } from "lucide-react";
import { timeAgo } from "@/lib/constants";
import { cn } from "@/lib/cn";

export type CommentView = {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; avatar: string };
  replies: CommentView[];
};

type Viewer = { id: string; name: string; avatar: string; role: string } | null;

export function CommentSection({
  listingId,
  comments,
  viewer,
  sellerId,
}: {
  listingId: string;
  comments: CommentView[];
  viewer: Viewer;
  sellerId: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<CommentView[]>(comments);
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const total = items.reduce((sum, item) => sum + 1 + item.replies.length, 0);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!viewer) {
      router.push(`/login?next=/listings/${listingId}`);
      return;
    }
    if (!content.trim() || sending) return;
    setSending(true);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listingId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          parentId: replyTo?.id,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "留言失败");

      const created: CommentView = {
        id: result.data.id,
        content: result.data.content,
        createdAt: result.data.createdAt,
        author: result.data.author,
        replies: [],
      };
      if (replyTo) {
        const parentId = replyTo.id;
        setItems((previous) =>
          previous.map((item) =>
            item.id === parentId
              ? { ...item, replies: [...item.replies, created] }
              : item,
          ),
        );
      } else {
        setItems((previous) => [...previous, created]);
      }
      setContent("");
      setReplyTo(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "留言失败，请稍后再试");
    } finally {
      setSending(false);
    }
  }

  async function remove(commentId: string) {
    if (!window.confirm("删除这条留言？")) return;
    setDeletingId(commentId);
    try {
      const response = await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "删除失败");
      }
      setItems((previous) =>
        previous
          .filter((item) => item.id !== commentId)
          .map((item) => ({
            ...item,
            replies: item.replies.filter((reply) => reply.id !== commentId),
          })),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
    } finally {
      setDeletingId(null);
    }
  }

  function renderComment(comment: CommentView, depth = 0) {
    const canDelete =
      viewer && (viewer.id === comment.author.id || viewer.role === "ADMIN");
    const isSeller = comment.author.id === sellerId;

    return (
      <div key={comment.id} className={cn(depth > 0 && "ml-10 sm:ml-14")}>
        <div className="flex gap-3 py-4">
          <span
            className={cn(
              "grid shrink-0 place-items-center rounded-full bg-brand-soft text-lg",
              depth > 0 ? "size-8" : "size-9",
            )}
          >
            {comment.author.avatar}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-sm font-medium">{comment.author.name}</span>
              {isSeller && (
                <span className="rounded-full bg-brand px-1.5 py-0.5 text-[0.6rem] font-medium text-cream">
                  卖家
                </span>
              )}
              <span className="text-[0.68rem] text-muted" suppressHydrationWarning>
                {timeAgo(comment.createdAt)}
              </span>
            </div>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-7 text-ink-soft">
              {comment.content}
            </p>
            <div className="mt-1.5 flex items-center gap-3 text-[0.7rem] text-muted">
              {depth === 0 && viewer && (
                <button
                  type="button"
                  onClick={() => {
                    setReplyTo({ id: comment.id, name: comment.author.name });
                    document
                      .getElementById("comment-input")
                      ?.scrollIntoView({ behavior: "smooth", block: "center" });
                    document.getElementById("comment-input")?.focus();
                  }}
                  className="flex items-center gap-1 transition-colors hover:text-brand"
                >
                  <CornerDownRight className="size-3" /> 回复
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => remove(comment.id)}
                  disabled={deletingId === comment.id}
                  className="flex items-center gap-1 transition-colors hover:text-clay disabled:opacity-50"
                >
                  {deletingId === comment.id ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <Trash2 className="size-3" />
                  )}
                  删除
                </button>
              )}
            </div>
          </div>
        </div>
        {comment.replies.length > 0 && (
          <div className="border-l border-line/80 pl-1 sm:pl-2">
            {comment.replies.map((reply) => renderComment(reply, depth + 1))}
          </div>
        )}
      </div>
    );
  }

  return (
    <section id="comments" className="surface-card rounded-[1.8rem] p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
          <MessageCircle className="size-5 text-brand" />
          留言与问询
          <span className="text-sm font-normal text-muted">{total}</span>
        </h2>
        <p className="hidden text-xs text-muted sm:block">友善交流，交易更安心</p>
      </div>

      <form onSubmit={submit} className="mt-5 rounded-2xl border border-line bg-white/55 p-3">
        {replyTo && (
          <div className="mb-2 flex items-center justify-between rounded-xl bg-brand-soft/70 px-3 py-1.5 text-xs text-brand-deep">
            <span>正在回复 @{replyTo.name}</span>
            <button type="button" onClick={() => setReplyTo(null)} className="hover:underline">
              取消
            </button>
          </div>
        )}
        <div className="flex gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-lg">
            {viewer?.avatar ?? "🌱"}
          </span>
          <div className="min-w-0 flex-1">
            <textarea
              id="comment-input"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder={
                viewer ? "问问成色、约个面交时间，或者留句鼓励～" : "登录后即可留言"
              }
              rows={2}
              maxLength={300}
              disabled={!viewer}
              className="w-full resize-none bg-transparent text-sm leading-6 outline-none placeholder:text-muted/70 disabled:cursor-not-allowed"
            />
            <div className="mt-1 flex items-center justify-between">
              <span className="text-[0.68rem] text-muted">{content.length}/300</span>
              {viewer ? (
                <button
                  type="submit"
                  disabled={sending || !content.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-medium text-cream transition-colors hover:bg-brand-deep disabled:opacity-50"
                >
                  {sending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
                  {sending ? "发送中" : "发送留言"}
                </button>
              ) : (
                <Link
                  href={`/login?next=/listings/${listingId}`}
                  className="rounded-xl bg-brand px-3.5 py-2 text-xs font-medium text-cream"
                >
                  去登录
                </Link>
              )}
            </div>
          </div>
        </div>
      </form>

      {error && (
        <p className="mt-3 rounded-xl bg-clay/10 px-3 py-2 text-xs text-clay">{error}</p>
      )}

      <div className="mt-3 divide-y divide-line/70">
        {items.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-muted">还没有人留言，来问第一句吧 🌿</p>
          </div>
        ) : (
          items.map((comment) => renderComment(comment))
        )}
      </div>
    </section>
  );
}
