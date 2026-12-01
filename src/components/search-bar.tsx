import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

export function SearchBar({
  defaultValue = "",
  category,
  sort,
}: {
  defaultValue?: string;
  category?: string;
  sort?: string;
}) {
  return (
    <form action="/" className="w-full">
      <div className="flex items-center gap-2 rounded-[1.4rem] border border-line bg-cream p-2 shadow-[0_18px_40px_-30px_rgba(29,42,35,0.55)] transition-colors focus-within:border-brand/50">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand-soft/70 text-brand">
          <Search className="size-4.5" />
        </span>
        <input
          type="search"
          name="q"
          defaultValue={defaultValue}
          placeholder="搜搜看：iPad、教材、吉他…"
          className="h-10 min-w-0 flex-1 bg-transparent px-1 text-sm text-ink outline-none placeholder:text-muted/80"
          aria-label="搜索闲置"
        />
        {category ? <input type="hidden" name="category" value={category} /> : null}
        {sort ? <input type="hidden" name="sort" value={sort} /> : null}
        <button
          type="submit"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-2xl bg-brand px-4 text-sm font-medium text-cream transition-colors hover:bg-brand-deep"
        >
          搜索
          <ArrowRight className="size-3.5" />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 px-1 text-xs text-muted">
        <span>大家都在搜</span>
        {["iPad", "考研资料", "自行车", "吉他", "台灯"].map((word) => (
          <Link
            key={word}
            href={`/?q=${encodeURIComponent(word)}`}
            className="rounded-full bg-white/60 px-2.5 py-1 text-ink-soft transition-colors hover:bg-brand-soft hover:text-brand-deep"
          >
            {word}
          </Link>
        ))}
      </div>
    </form>
  );
}
