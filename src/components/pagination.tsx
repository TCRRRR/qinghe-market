import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

export function Pagination({
  page,
  totalPages,
  params,
}: {
  page: number;
  totalPages: number;
  params: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const buildHref = (target: number) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value && key !== "page") search.set(key, value);
    });
    if (target > 1) search.set("page", String(target));
    const query = search.toString();
    return query ? `/?${query}` : "/";
  };

  const pages: (number | "…")[] = [];
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (start > 1) pages.unshift(1, "…");
  if (end < totalPages) pages.push("…", totalPages);

  return (
    <nav className="mt-12 flex items-center justify-center gap-1.5" aria-label="分页">
      {page > 1 ? (
        <Link
          href={buildHref(page - 1)}
          className="grid size-9 place-items-center rounded-full border border-line bg-cream text-ink-soft transition-colors hover:border-brand hover:text-brand"
          aria-label="上一页"
        >
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span className="grid size-9 place-items-center rounded-full border border-line/60 text-muted/40">
          <ChevronLeft className="size-4" />
        </span>
      )}

      {pages.map((item, index) =>
        item === "…" ? (
          <span key={`gap-${index}`} className="px-1 text-sm text-muted">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={buildHref(item)}
            className={cn(
              "grid size-9 place-items-center rounded-full border text-sm transition-colors",
              item === page
                ? "border-brand bg-brand font-semibold text-cream"
                : "border-line bg-cream text-ink-soft hover:border-brand hover:text-brand",
            )}
            aria-current={item === page ? "page" : undefined}
          >
            {item}
          </Link>
        ),
      )}

      {page < totalPages ? (
        <Link
          href={buildHref(page + 1)}
          className="grid size-9 place-items-center rounded-full border border-line bg-cream text-ink-soft transition-colors hover:border-brand hover:text-brand"
          aria-label="下一页"
        >
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className="grid size-9 place-items-center rounded-full border border-line/60 text-muted/40">
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
