"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";

const demoAccounts = [
  { label: "买家 · 林小满", email: "linfan@qinghe.edu", password: "123456" },
  { label: "卖家 · 陈屿", email: "chenyu@qinghe.edu", password: "123456" },
  { label: "管理员", email: "admin@qinghe.edu", password: "admin123" },
];

export function AuthForm({
  mode,
  next,
}: {
  mode: "login" | "register";
  next: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [campus, setCampus] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isLogin = mode === "login";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (!isLogin && name.trim().length < 2) return setError("昵称至少 2 个字符");
    if (!isLogin && password !== confirm) return setError("两次输入的密码不一致");
    if (password.length < 6) return setError("密码至少 6 位");

    setLoading(true);
    try {
      const response = await fetch(isLogin ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isLogin
            ? { email, password }
            : { email, password, name, campus },
        ),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "操作失败");
      router.push(next || "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "操作失败，请稍后再试");
      setLoading(false);
    }
  }

  const inputClass =
    "h-12 w-full rounded-xl border border-line bg-white/80 px-3.5 text-sm text-ink outline-none transition-all placeholder:text-muted/70 focus:border-brand/60 focus:ring-4 focus:ring-brand/10";

  return (
    <div>
      <div>
        <p className="text-xs font-medium tracking-[0.22em] text-brand">
          {isLogin ? "WELCOME BACK" : "JOIN QINGHE"}
        </p>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
          {isLogin ? "欢迎回到青禾" : "加入青禾集市"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          {isLogin
            ? "登录后可以发布闲置、收藏好物，和同学留言交流。"
            : "注册一个账号，让宿舍里吃灰的好物重新流动起来。"}
        </p>
      </div>

      <form onSubmit={submit} className="mt-7 space-y-4">
        {!isLogin && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-2 block text-xs font-semibold text-ink-soft">
                昵称
              </label>
              <input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="怎么称呼你？"
                maxLength={20}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="campus" className="mb-2 block text-xs font-semibold text-ink-soft">
                院系 / 校区（选填）
              </label>
              <input
                id="campus"
                value={campus}
                onChange={(event) => setCampus(event.target.value)}
                placeholder="例如：计算机学院"
                maxLength={30}
                className={inputClass}
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="email" className="mb-2 block text-xs font-semibold text-ink-soft">
            校园邮箱
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@qinghe.edu"
            className={inputClass}
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-xs font-semibold text-ink-soft">
            密码
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={isLogin ? "输入登录密码" : "至少 6 位字符"}
              className={`${inputClass} pr-11`}
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-ink"
              aria-label={showPassword ? "隐藏密码" : "显示密码"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {!isLogin && (
          <div>
            <label htmlFor="confirm" className="mb-2 block text-xs font-semibold text-ink-soft">
              确认密码
            </label>
            <input
              id="confirm"
              type={showPassword ? "text" : "password"}
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              placeholder="再输入一次密码"
              className={inputClass}
              autoComplete="new-password"
              required
            />
          </div>
        )}

        {error && (
          <p className="flex items-center gap-2 rounded-xl border border-clay/20 bg-clay/10 px-3.5 py-2.5 text-xs text-clay">
            <AlertCircle className="size-3.5 shrink-0" />
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-medium text-cream shadow-[0_16px_30px_-18px_rgba(22,61,45,0.9)] transition-all hover:bg-brand-deep disabled:opacity-60"
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : null}
          {loading ? "请稍候…" : isLogin ? "登录集市" : "创建账号"}
          {!loading && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
        </button>
      </form>

      {isLogin && (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-white/45 p-4">
          <p className="text-[0.68rem] font-semibold tracking-wide text-muted">
            课程演示账号（点击自动填入）
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                  setError("");
                }}
                className="rounded-full border border-line bg-cream px-3 py-1.5 text-xs text-ink-soft transition-colors hover:border-brand/40 hover:text-brand"
              >
                {account.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-muted">
        {isLogin ? "还没有账号？" : "已经有账号了？"}{" "}
        <Link
          href={`${isLogin ? "/register" : "/login"}${next ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="font-medium text-brand hover:underline"
        >
          {isLogin ? "注册一个" : "直接登录"}
        </Link>
      </p>
    </div>
  );
}
