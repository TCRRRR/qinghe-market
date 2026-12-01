import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, Leaf, Lightbulb, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PublishForm } from "@/components/publish-form";

export const metadata: Metadata = { title: "发布闲置" };

export default async function PublishPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/publish");

  const categories = await prisma.category.findMany({
    orderBy: { sort: "asc" },
    select: { id: true, name: true, emoji: true },
  });

  return (
    <div className="mx-auto max-w-6xl px-5 pb-6 pt-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-brand">
          青禾集市
        </Link>
        <ChevronRight className="size-3 text-muted/50" />
        <span className="text-ink-soft">发布闲置</span>
      </nav>

      <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-[0.68rem] font-semibold tracking-[0.24em] text-brand">
            <Leaf className="size-3.5" /> NEW LISTING
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-[2.6rem]">
            把闲置交出来，让它继续发光
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
            认真写几句，遇到有缘人的概率会高很多。发布后可以随时修改在售状态。
          </p>
        </div>
        <div className="flex gap-2 text-[0.68rem] text-muted">
          <span className="flex items-center gap-1 rounded-full border border-line bg-cream px-3 py-1.5">
            <ShieldCheck className="size-3.5 text-brand" /> 仅校内可见
          </span>
          <span className="flex items-center gap-1 rounded-full border border-line bg-cream px-3 py-1.5">
            <Lightbulb className="size-3.5 text-amber" /> 30 秒发布
          </span>
        </div>
      </div>

      <div className="mt-8">
        <PublishForm
          categories={categories}
          defaultCampus={user.campus}
          defaultContact=""
        />
      </div>
    </div>
  );
}
