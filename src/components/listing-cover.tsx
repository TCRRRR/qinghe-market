import { gradientOf } from "@/lib/constants";
import { cn } from "@/lib/cn";

export function ListingCover({
  emoji,
  gradient,
  className,
  emojiClassName,
  children,
  rounded = "rounded-[1.4rem]",
}: {
  emoji: string;
  gradient: number;
  className?: string;
  emojiClassName?: string;
  children?: React.ReactNode;
  rounded?: string;
}) {
  const palette = gradientOf(gradient);

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden",
        rounded,
        className,
      )}
      style={{
        background: `linear-gradient(145deg, ${palette.from} 0%, ${palette.to} 100%)`,
      }}
    >
      {/* 光斑与圆环，给纯色封面增加层次 */}
      <div
        className="pointer-events-none absolute -right-8 -top-10 size-36 rounded-full opacity-70 blur-2xl"
        style={{ background: palette.ring }}
      />
      <div
        className="pointer-events-none absolute -bottom-14 -left-10 size-40 rounded-full border-[14px] opacity-30"
        style={{ borderColor: palette.ink }}
      />
      <div
        className="pointer-events-none absolute bottom-4 right-4 size-14 rounded-full border opacity-25"
        style={{ borderColor: palette.ink }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage: `radial-gradient(${palette.ink} 1px, transparent 1px)`,
          backgroundSize: "14px 14px",
          maskImage: "linear-gradient(135deg, transparent 30%, black 100%)",
          WebkitMaskImage: "linear-gradient(135deg, transparent 30%, black 100%)",
        }}
      />

      <div className="relative flex h-full items-center justify-center">
        <span
          className="pointer-events-none absolute h-[48%] aspect-square rounded-full bg-white/40 blur-2xl"
          aria-hidden
        />
        <span
          className={cn(
            "relative select-none text-[3.8rem] leading-none drop-shadow-[0_12px_18px_rgba(29,42,35,0.2)] transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3",
            emojiClassName,
          )}
          aria-hidden
        >
          {emoji}
        </span>
      </div>

      {children}
    </div>
  );
}
