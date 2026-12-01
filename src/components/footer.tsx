import Link from "next/link";
import { ArrowUpRight, Sprout } from "lucide-react";
import { SITE } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line/80 bg-[#efeadd]">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2">
              <span className="grid size-8 place-items-center rounded-xl bg-brand text-cream">
                <Sprout className="size-4" />
              </span>
              <span className="font-serif text-xl font-bold">青禾集市</span>
            </div>
            <p className="mt-4 text-sm leading-7 text-muted">
              {SITE.description}
            </p>
            <p className="mt-3 text-xs text-muted/80">
              一个用于《互联网应用开发》课程的全栈演示项目。
            </p>
          </div>

          <div className="grid grid-cols-3 gap-x-4 gap-y-6 text-sm sm:gap-x-12">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] text-muted">
                逛集市
              </p>
              <Link href="/" className="block text-ink-soft hover:text-brand">
                全部好物
              </Link>
              <Link href="/?sort=popular" className="block text-ink-soft hover:text-brand">
                人气榜单
              </Link>
              <Link href="/?category=books" className="block text-ink-soft hover:text-brand">
                教材流转
              </Link>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] text-muted">
                参与
              </p>
              <Link href="/publish" className="block text-ink-soft hover:text-brand">
                发布闲置
              </Link>
              <Link href="/me" className="block text-ink-soft hover:text-brand">
                个人中心
              </Link>
              <Link href="/register" className="block text-ink-soft hover:text-brand">
                加入社区
              </Link>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] text-muted">
                关于
              </p>
              <a
                href="https://nextjs.org"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-ink-soft hover:text-brand"
              >
                Next.js <ArrowUpRight className="size-3" />
              </a>
              <a
                href="https://www.prisma.io"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-ink-soft hover:text-brand"
              >
                Prisma <ArrowUpRight className="size-3" />
              </a>
              <span className="block text-ink-soft">SQLite</span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} 青禾集市 · 校园闲置，温柔流转</p>
          <p>用 Next.js 15 / Prisma / SQLite 构建 · 仅用于课程学习</p>
        </div>
      </div>
    </footer>
  );
}
