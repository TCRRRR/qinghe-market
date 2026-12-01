import Link from "next/link";
import { Sprout } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5">
      <span className="relative grid size-10 place-items-center rounded-2xl bg-brand text-cream shadow-[0_6px_18px_-8px_rgba(22,61,45,0.9)] transition-transform duration-300 group-hover:-rotate-6">
        <Sprout className="size-5" strokeWidth={2.2} />
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-paper bg-amber" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[1.35rem] font-bold tracking-tight text-ink">
          青禾集市
        </span>
        {!compact && (
          <span className="mt-1 text-[0.6rem] font-medium tracking-[0.24em] text-muted">
            QINGHE MARKET
          </span>
        )}
      </span>
    </Link>
  );
}
