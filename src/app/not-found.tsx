import Link from "next/link";
import { ArrowLeft, Sprout } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg items-center px-5">
      <div className="w-full text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-[1.4rem] bg-brand-soft text-3xl">
          🌱
        </span>
        <p className="mt-6 font-serif text-[4rem] font-bold leading-none text-brand/25">404</p>
        <h1 className="mt-2 font-serif text-2xl font-bold">这件好物可能已经被人带回家了</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          页面不存在，或者它已经被删除。回集市看看其他正在发芽的闲置吧。
        </p>
        <div className="mt-7 flex justify-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-cream"
          >
            <ArrowLeft className="size-4" /> 回到集市
          </Link>
          <Link
            href="/publish"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-5 py-2.5 text-sm text-ink-soft"
          >
            <Sprout className="size-4" /> 发布闲置
          </Link>
        </div>
      </div>
    </div>
  );
}
