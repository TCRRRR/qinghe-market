"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Eye,
  Heart,
  Loader2,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { STATUSES, formatDate, formatPrice } from "@/lib/constants";
import { cn } from "@/lib/cn";

type AdminListing = {
  id: string;
  title: string;
  emoji: string;
  price: number;
  status: string;
  views: number;
  createdAt: string;
  seller: { name: string };
  category: { name: string };
};

type AdminUser = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  createdAt: string;
  _count: { listings: number };
};

export function AdminDashboard({
  stats,
  listings,
  users,
  currentAdminId,
}: {
  stats: {
    users: number;
    listings: number;
    available: number;
    sold: number;
    favorites: number;
    comments: number;
    views: number;
  };
  listings: AdminListing[];
  users: AdminUser[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"listings" | "users">("listings");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("ALL");
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      const matchesKeyword =
        !keyword ||
        item.title.toLowerCase().includes(keyword.toLowerCase()) ||
        item.seller.name.includes(keyword);
      const matchesStatus = status === "ALL" || item.status === status;
      return matchesKeyword && matchesStatus;
    });
  }, [listings, keyword, status]);

  async function changeStatus(id: string, nextStatus: string) {
    setPendingId(id);
    setError("");
    try {
      const response = await fetch(`/api/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "更新失败");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "更新失败");
    } finally {
      setPendingId(null);
    }
  }

  async function removeListing(id: string) {
    if (!window.confirm("删除后不可恢复，确定继续？")) return;
    setPendingId(id);
    setError("");
    try {
      const response = await fetch(`/api/listings/${id}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "删除失败");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
    } finally {
      setPendingId(null);
    }
  }

  async function toggleRole(user: AdminUser) {
    const nextRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    if (
      nextRole === "ADMIN" &&
      !window.confirm(`确认将 ${user.name} 设为管理员？管理员可以管理全部内容。`)
    ) {
      return;
    }
    setPendingId(user.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error ?? "更新失败");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "更新失败");
    } finally {
      setPendingId(null);
    }
  }

  const statCards = [
    { label: "注册同学", value: stats.users, icon: Users, tone: "bg-[#e3edf3] text-[#2d5b78]" },
    { label: "闲置总数", value: stats.listings, icon: Package, tone: "bg-[#e4efe6] text-[#276041]" },
    { label: "在售好物", value: stats.available, icon: Heart, tone: "bg-[#f6efdc] text-[#7a6323]" },
    { label: "累计浏览", value: stats.views, icon: Eye, tone: "bg-[#f3e6e2] text-[#8a4a3a]" },
    { label: "收藏次数", value: stats.favorites, icon: Heart, tone: "bg-[#ece6f2] text-[#4c3f68]" },
    { label: "留言互动", value: stats.comments, icon: MessageCircle, tone: "bg-[#e0efe8] text-[#245443]" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {statCards.map((card) => (
          <div key={card.label} className="surface-card rounded-2xl p-4">
            <span className={cn("grid size-8 place-items-center rounded-xl", card.tone)}>
              <card.icon className="size-4" />
            </span>
            <p className="mt-3 font-serif text-2xl font-bold tabular-nums">
              {card.value.toLocaleString("zh-CN")}
            </p>
            <p className="mt-0.5 text-[0.7rem] text-muted">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="surface-card overflow-hidden rounded-[1.8rem]">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1 rounded-full bg-paper p-1">
            <button
              type="button"
              onClick={() => setTab("listings")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                tab === "listings" ? "bg-cream text-ink shadow-sm" : "text-muted",
              )}
            >
              闲置管理
            </button>
            <button
              type="button"
              onClick={() => setTab("users")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                tab === "users" ? "bg-cream text-ink shadow-sm" : "text-muted",
              )}
            >
              用户管理
            </button>
          </div>

          {tab === "listings" && (
            <div className="flex flex-wrap items-center gap-2">
              <label className="flex h-9 items-center gap-1.5 rounded-full border border-line bg-white/70 px-3">
                <Search className="size-3.5 text-muted" />
                <input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="搜索标题或卖家"
                  className="w-36 bg-transparent text-xs outline-none placeholder:text-muted/70"
                />
              </label>
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="h-9 rounded-full border border-line bg-white/70 px-3 text-xs outline-none"
                aria-label="按状态筛选"
              >
                <option value="ALL">全部状态</option>
                {Object.entries(STATUSES).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {error && (
          <p className="border-b border-clay/10 bg-clay/5 px-5 py-2 text-xs text-clay">{error}</p>
        )}

        {tab === "listings" ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-line/80 text-[0.68rem] uppercase tracking-wider text-muted">
                  <th className="px-5 py-3 font-medium">闲置</th>
                  <th className="px-3 py-3 font-medium">卖家 / 分类</th>
                  <th className="px-3 py-3 font-medium">价格</th>
                  <th className="px-3 py-3 font-medium">浏览</th>
                  <th className="px-3 py-3 font-medium">状态</th>
                  <th className="px-5 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {filteredListings.map((item) => (
                  <tr key={item.id} className="group hover:bg-white/40">
                    <td className="max-w-[280px] px-5 py-3">
                      <Link
                        href={`/listings/${item.id}`}
                        className="flex items-center gap-2.5 font-medium hover:text-brand"
                      >
                        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-paper text-lg">
                          {item.emoji}
                        </span>
                        <span className="truncate">{item.title}</span>
                      </Link>
                    </td>
                    <td className="px-3 py-3 text-xs text-muted">
                      <p className="text-ink-soft">{item.seller.name}</p>
                      <p>{item.category.name}</p>
                    </td>
                    <td className="px-3 py-3 font-serif font-semibold text-clay">
                      ¥{formatPrice(item.price)}
                    </td>
                    <td className="px-3 py-3 text-xs tabular-nums text-muted">{item.views}</td>
                    <td className="px-3 py-3">
                      <select
                        value={item.status}
                        disabled={pendingId === item.id}
                        onChange={(event) => changeStatus(item.id, event.target.value)}
                        className="rounded-full border border-line bg-white/80 px-2 py-1 text-[0.68rem] outline-none"
                        aria-label={`修改 ${item.title} 的状态`}
                      >
                        {Object.entries(STATUSES).map(([key, value]) => (
                          <option key={key} value={key}>
                            {value.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <span className="text-[0.65rem] text-muted">
                          {formatDate(item.createdAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeListing(item.id)}
                          disabled={pendingId === item.id}
                          className="grid size-7 place-items-center rounded-lg text-muted transition-colors hover:bg-clay/10 hover:text-clay disabled:opacity-50"
                          aria-label="删除闲置"
                        >
                          {pendingId === item.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredListings.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-sm text-muted">
                      没有符合条件的闲置
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line/80 text-[0.68rem] uppercase tracking-wider text-muted">
                  <th className="px-5 py-3 font-medium">用户</th>
                  <th className="px-3 py-3 font-medium">邮箱</th>
                  <th className="px-3 py-3 font-medium">发布数</th>
                  <th className="px-3 py-3 font-medium">注册时间</th>
                  <th className="px-5 py-3 text-right font-medium">角色</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-white/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-8 place-items-center rounded-full bg-brand-soft text-lg">
                          {user.avatar}
                        </span>
                        <span className="font-medium">{user.name}</span>
                        {user.role === "ADMIN" && (
                          <ShieldCheck className="size-3.5 text-brand" />
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs text-muted">{user.email}</td>
                    <td className="px-3 py-3 text-xs tabular-nums text-muted">
                      {user._count.listings}
                    </td>
                    <td className="px-3 py-3 text-xs text-muted">{formatDate(user.createdAt)}</td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleRole(user)}
                        disabled={pendingId === user.id || user.id === currentAdminId}
                        title={
                          user.id === currentAdminId ? "不能修改自己的角色" : undefined
                        }
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[0.68rem] transition-colors disabled:opacity-50",
                          user.role === "ADMIN"
                            ? "border-brand/30 bg-brand-soft text-brand-deep"
                            : "border-line bg-white/70 text-ink-soft hover:border-brand/40",
                        )}
                      >
                        {pendingId === user.id
                          ? "更新中…"
                          : user.role === "ADMIN"
                            ? "管理员"
                            : "普通用户"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
