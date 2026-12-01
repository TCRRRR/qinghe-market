import Link from "next/link";
import { ArrowLeft, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-68px)] max-w-6xl gap-0 px-0 lg:grid-cols-[0.95fr_1fr] lg:gap-10 lg:px-5 lg:py-10">
      {/* 品牌面板 */}
      <aside className="relative hidden overflow-hidden rounded-[2rem] bg-brand p-10 text-cream lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-[#357f5c]/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 size-80 rounded-full bg-[#123526]/80 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: "radial-gradient(#f5f1e6 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-2xl bg-cream text-brand">
              <Leaf className="size-5" />
            </span>
            <span className="font-serif text-xl font-bold">青禾集市</span>
          </Link>

          <div className="mt-14">
            <p className="text-[0.68rem] tracking-[0.26em] text-cream/50">
              QINGHE MARKET · SINCE 2026
            </p>
            <h2 className="mt-5 font-serif text-[2.4rem] font-bold leading-[1.3]">
              让每一件闲置，
              <br />
              都能遇到
              <br />
              <span className="relative inline-block">
                下一个喜欢它的人
                <span className="absolute -bottom-1.5 left-0 h-2 w-full rounded-full bg-amber/50" />
              </span>
              。
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-7 text-cream/65">
              在青禾，交易不只是交易。是把用不上的东西交出去，也是在校园里多认识一个同学。
            </p>

            <figure className="mt-9 max-w-sm rounded-2xl border border-cream/10 bg-cream/[0.06] p-5 backdrop-blur-sm">
              <blockquote className="font-serif text-[0.95rem] leading-8 text-cream/85">
                “把台灯交给学妹的那天，
                <br />
                才发现毕业也可以很轻。”
              </blockquote>
              <figcaption className="mt-3 flex items-center gap-2 text-[0.62rem] text-cream/40">
                <span className="h-px w-4 bg-cream/30" /> 2025 届 · 陈屿
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="relative mt-10">
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { emoji: "📚", title: "教材流转", desc: "学长学姐的笔记" },
              { emoji: "🚲", title: "代步好物", desc: "毕业季的自行车" },
              { emoji: "🎸", title: "兴趣装备", desc: "三分钟热度也值" },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-cream/10 bg-cream/5 p-3 backdrop-blur-sm"
              >
                <span className="text-xl">{item.emoji}</span>
                <p className="mt-2 text-xs font-medium">{item.title}</p>
                <p className="mt-0.5 text-[0.6rem] text-cream/45">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-cream/10 pt-5 text-[0.68rem] text-cream/50">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5" /> 校园邮箱注册
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles className="size-3.5" /> 零平台费
            </span>
          </div>
        </div>
      </aside>

      {/* 表单区域 */}
      <section className="relative flex flex-col justify-center px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
        <div className="mb-8 flex items-center justify-between lg:hidden">
          <Logo compact />
          <Link
            href="/"
            className="flex items-center gap-1 text-xs text-muted hover:text-brand"
          >
            <ArrowLeft className="size-3.5" /> 回集市
          </Link>
        </div>
        <div className="mx-auto w-full max-w-md">
          <div className="surface-card rounded-[2rem] p-6 sm:p-9">{children}</div>
          <p className="mt-5 text-center text-[0.68rem] leading-5 text-muted/80">
            继续即表示你同意青禾集市的友善交易约定
            <br />
            仅用于课程学习演示 · 请勿填写真实敏感信息
          </p>
        </div>
      </section>
    </div>
  );
}
