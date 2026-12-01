"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Plus,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/cn";

type NavUser = {
  id: string;
  name: string;
  avatar: string;
  role: string;
};

const links = [
  { href: "/", label: "逛集市" },
  { href: "/publish", label: "发布闲置" },
  { href: "/me", label: "我的集市" },
];

export function Navbar({ user }: { user: NavUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setMenuOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm transition-colors",
                  isActive(link.href)
                    ? "bg-brand-soft font-semibold text-brand-deep"
                    : "text-ink-soft hover:bg-white/70 hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "ADMIN" && (
              <Link
                href="/admin"
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm transition-colors",
                  pathname.startsWith("/admin")
                    ? "bg-brand-soft font-semibold text-brand-deep"
                    : "text-ink-soft hover:bg-white/70 hover:text-ink",
                )}
              >
                <ShieldCheck className="size-4" />
                管理后台
              </Link>
            )}
          </nav>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            href="/publish"
            className="group inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2.5 text-sm font-medium text-cream shadow-[0_10px_24px_-14px_rgba(22,61,45,0.9)] transition-all hover:bg-brand-deep hover:shadow-[0_14px_26px_-14px_rgba(22,61,45,0.9)]"
          >
            <Plus className="size-4 transition-transform group-hover:rotate-90" />
            发布闲置
          </Link>

          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-line bg-cream py-1 pl-1 pr-2.5 transition-colors hover:border-[#cfc7b0]"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="grid size-8 place-items-center rounded-full bg-brand-soft text-lg">
                  {user.avatar}
                </span>
                <span className="max-w-20 truncate text-sm font-medium">
                  {user.name}
                </span>
                <ChevronDown
                  className={cn(
                    "size-3.5 text-muted transition-transform",
                    menuOpen && "rotate-180",
                  )}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+10px)] w-52 overflow-hidden rounded-2xl border border-line bg-cream p-1.5 shadow-[0_24px_50px_-24px_rgba(29,42,35,0.5)]"
                >
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold">{user.name}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {user.role === "ADMIN" ? "集市管理员" : "青禾同学"}
                    </p>
                  </div>
                  <div className="my-1 h-px bg-line" />
                  <Link
                    href="/me"
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-brand-soft/60"
                  >
                    <UserRound className="size-4" /> 个人中心
                  </Link>
                  <Link
                    href="/me?tab=listings"
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-brand-soft/60"
                  >
                    <Package className="size-4" /> 我的发布
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-ink-soft hover:bg-brand-soft/60"
                    >
                      <LayoutDashboard className="size-4" /> 管理后台
                    </Link>
                  )}
                  <div className="my-1 h-px bg-line" />
                  <button
                    type="button"
                    onClick={logout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-clay hover:bg-clay/10 disabled:opacity-60"
                  >
                    <LogOut className="size-4" />
                    {loggingOut ? "正在退出…" : "退出登录"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className="rounded-full px-3.5 py-2.5 text-sm text-ink-soft transition-colors hover:text-brand"
              >
                登录
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-[#cfc7b0] bg-cream px-4 py-2.5 text-sm font-medium transition-colors hover:border-brand hover:text-brand"
              >
                注册
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/publish"
            className="grid size-9 place-items-center rounded-full bg-brand text-cream"
            aria-label="发布闲置"
          >
            <Plus className="size-4" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="grid size-9 place-items-center rounded-full border border-line bg-cream"
            aria-label="打开菜单"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-cream px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm",
                  isActive(link.href)
                    ? "bg-brand-soft font-semibold text-brand-deep"
                    : "text-ink-soft",
                )}
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "ADMIN" && (
              <Link href="/admin" className="rounded-xl px-3 py-2.5 text-sm text-ink-soft">
                管理后台
              </Link>
            )}
          </nav>
          <div className="mt-3 border-t border-line pt-3">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-lg">
                    {user.avatar}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted">
                      {user.role === "ADMIN" ? "管理员" : "青禾同学"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-full border border-line px-3 py-1.5 text-xs text-clay"
                >
                  退出
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  className="flex-1 rounded-full border border-line py-2.5 text-center text-sm"
                >
                  登录
                </Link>
                <Link
                  href="/register"
                  className="flex-1 rounded-full bg-brand py-2.5 text-center text-sm font-medium text-cream"
                >
                  注册
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
