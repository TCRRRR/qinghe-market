"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { SORTS } from "@/lib/constants";
import { cn } from "@/lib/cn";

type Category = { id: string; name: string; slug: string; emoji: string };

export function FilterBar({
  categories,
  activeCategory,
  activeSort,
}: {
  categories: Category[];
  activeCategory: string;
  activeSort: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function apply(key: "category" | "sort", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    const query = params.toString();
    router.push(query ? `/?${query}` : "/", { scroll: false });
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => apply("category", "")}
          className={cn(
            "shrink-0 rounded-full border px-3.5 py-2 text-sm transition-all",
            !activeCategory
              ? "border-brand bg-brand text-cream shadow-[0_10px_20px_-14px_rgba(22,61,45,0.9)]"
              : "border-line bg-cream/70 text-ink-soft hover:border-[#cfc7b0] hover:text-ink",
          )}
        >
          全部好物
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => apply("category", category.slug)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-2 text-sm transition-all",
              activeCategory === category.slug
                ? "border-brand bg-brand text-cream shadow-[0_10px_20px_-14px_rgba(22,61,45,0.9)]"
                : "border-line bg-cream/70 text-ink-soft hover:border-[#cfc7b0] hover:text-ink",
            )}
          >
            <span className="mr-1">{category.emoji}</span>
            {category.name}
          </button>
        ))}
      </div>

      <label className="flex shrink-0 items-center gap-2 self-start rounded-full border border-line bg-cream/80 px-3 py-2 text-sm text-ink-soft lg:self-auto">
        <SlidersHorizontal className="size-3.5 text-muted" />
        <span className="text-xs text-muted">排序</span>
        <select
          value={activeSort}
          onChange={(event) => apply("sort", event.target.value)}
          className="cursor-pointer bg-transparent pr-1 text-sm font-medium text-ink outline-none"
          aria-label="排序方式"
        >
          {SORTS.map((sort) => (
            <option key={sort.value} value={sort.value}>
              {sort.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
