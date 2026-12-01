import Link from "next/link";
import { PackageSearch } from "lucide-react";

export function EmptyState({
  title = "这里还空空的",
  description = "换个关键词试试，或者成为第一个发布的人。",
  action,
}: {
  title?: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="surface-card flex flex-col items-center justify-center rounded-[2rem] px-6 py-20 text-center">
      <span className="grid size-16 place-items-center rounded-3xl bg-brand-soft/70 text-brand">
        <PackageSearch className="size-7" strokeWidth={1.6} />
      </span>
      <h3 className="mt-5 font-serif text-xl font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted">{description}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-6 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-brand-deep"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
