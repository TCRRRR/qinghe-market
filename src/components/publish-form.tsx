"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import { ListingCover } from "@/components/listing-cover";
import {
  CONDITIONS,
  EMOJI_CHOICES,
  GRADIENTS,
  formatPrice,
} from "@/lib/constants";
import { cn } from "@/lib/cn";

type Category = { id: string; name: string; emoji: string };

const initialForm = {
  title: "",
  categoryId: "",
  price: "",
  originalPrice: "",
  condition: "GOOD",
  tags: "",
  description: "",
  contact: "",
  campus: "",
};

export function PublishForm({
  categories,
  defaultCampus,
  defaultContact,
}: {
  categories: Category[];
  defaultCampus: string;
  defaultContact: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    ...initialForm,
    categoryId: categories[0]?.id ?? "",
    campus: defaultCampus,
    contact: defaultContact,
  });
  const [emoji, setEmoji] = useState("📦");
  const [gradient, setGradient] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const category = useMemo(
    () => categories.find((item) => item.id === form.categoryId),
    [categories, form.categoryId],
  );

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (form.title.trim().length < 2) return setError("标题至少 2 个字符");
    if (form.description.trim().length < 10) return setError("描述至少 10 个字符，写清楚成色和配件更容易成交");
    if (form.price === "" || Number.isNaN(Number(form.price))) return setError("请填写有效价格");
    if (!form.categoryId) return setError("请选择分类");

    setSubmitting(true);
    try {
      const response = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          price: Number(form.price),
          originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
          categoryId: form.categoryId,
          condition: form.condition,
          emoji,
          gradient,
          tags: form.tags,
          contact: form.contact,
          campus: form.campus,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "发布失败");
      router.push(`/listings/${result.data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "发布失败，请稍后再试");
      setSubmitting(false);
    }
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-line bg-white/75 px-3.5 text-sm text-ink outline-none transition-all placeholder:text-muted/70 focus:border-brand/60 focus:ring-4 focus:ring-brand/10";
  const labelClass = "mb-2 block text-xs font-semibold tracking-wide text-ink-soft";

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-5">
        <section className="surface-card rounded-[1.8rem] p-6">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">
              1
            </span>
            <h2 className="font-serif text-lg font-semibold">它是什么？</h2>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="title" className={labelClass}>
                标题 <span className="text-clay">*</span>
              </label>
              <input
                id="title"
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
                maxLength={40}
                placeholder="例如：iPad Air 5 · 64G 星空色"
                className={inputClass}
              />
              <p className="mt-1 text-right text-[0.68rem] text-muted">{form.title.length}/40</p>
            </div>

            <div>
              <span className={labelClass}>分类 <span className="text-clay">*</span></span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {categories.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => update("categoryId", item.id)}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-all",
                      form.categoryId === item.id
                        ? "border-brand bg-brand-soft/70 font-medium text-brand-deep"
                        : "border-line bg-white/60 text-ink-soft hover:border-brand/40",
                    )}
                  >
                    <span>{item.emoji}</span>
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="tags" className={labelClass}>
                标签 <span className="font-normal text-muted">（用逗号分隔，最多 6 个）</span>
              </label>
              <input
                id="tags"
                value={form.tags}
                onChange={(event) => update("tags", event.target.value)}
                placeholder="iPad, Apple, 学习"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="surface-card rounded-[1.8rem] p-6">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">
              2
            </span>
            <h2 className="font-serif text-lg font-semibold">价格与成色</h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="price" className={labelClass}>
                出手价（元）<span className="text-clay"> *</span>
              </label>
              <input
                id="price"
                type="number"
                min={0}
                value={form.price}
                onChange={(event) => update("price", event.target.value)}
                placeholder="0"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="originalPrice" className={labelClass}>
                原价（元，选填）
              </label>
              <input
                id="originalPrice"
                type="number"
                min={0}
                value={form.originalPrice}
                onChange={(event) => update("originalPrice", event.target.value)}
                placeholder="方便同学判断折扣"
                className={inputClass}
              />
            </div>
          </div>

          <div className="mt-4">
            <span className={labelClass}>成色</span>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(CONDITIONS).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => update("condition", key)}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-left transition-all",
                    form.condition === key
                      ? "border-brand bg-brand-soft/70"
                      : "border-line bg-white/60 hover:border-brand/40",
                  )}
                >
                  <span className="block text-sm font-medium">{item.short}</span>
                  <span className="mt-0.5 block text-[0.68rem] text-muted">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="surface-card rounded-[1.8rem] p-6">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">
              3
            </span>
            <h2 className="font-serif text-lg font-semibold">封面与故事</h2>
          </div>

          <div className="mt-5">
            <span className={labelClass}>选一个代表它的图标</span>
            <div className="grid grid-cols-10 gap-1.5">
              {EMOJI_CHOICES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setEmoji(item)}
                  aria-label={`选择图标 ${item}`}
                  className={cn(
                    "grid aspect-square place-items-center rounded-lg text-xl transition-all",
                    emoji === item
                      ? "scale-105 bg-brand-soft ring-2 ring-brand/40"
                      : "bg-white/50 hover:bg-white",
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <span className={labelClass}>封面配色</span>
            <div className="flex flex-wrap gap-2">
              {GRADIENTS.map((palette, index) => (
                <button
                  key={palette.from}
                  type="button"
                  onClick={() => setGradient(index)}
                  aria-label={`选择配色 ${index + 1}`}
                  aria-pressed={gradient === index}
                  className={cn(
                    "size-8 rounded-full border-2 transition-transform hover:scale-110",
                    gradient === index
                      ? "scale-110 border-brand ring-2 ring-brand/20"
                      : "border-white/80",
                  )}
                  style={{
                    background: `linear-gradient(135deg, ${palette.from}, ${palette.to})`,
                  }}
                />
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="description" className={labelClass}>
              描述 <span className="text-clay">*</span>
            </label>
            <textarea
              id="description"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              rows={6}
              maxLength={1000}
              placeholder="入手时间、使用情况、瑕疵、配件、交易方式……写得越清楚，越容易遇到有缘人。"
              className="w-full resize-y rounded-xl border border-line bg-white/75 px-3.5 py-3 text-sm leading-7 outline-none transition-all placeholder:text-muted/70 focus:border-brand/60 focus:ring-4 focus:ring-brand/10"
            />
            <p className="mt-1 text-right text-[0.68rem] text-muted">{form.description.length}/1000</p>
          </div>
        </section>

        <section className="surface-card rounded-[1.8rem] p-6">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">
              4
            </span>
            <h2 className="font-serif text-lg font-semibold">怎么找到你</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact" className={labelClass}>
                联系方式
              </label>
              <input
                id="contact"
                value={form.contact}
                onChange={(event) => update("contact", event.target.value)}
                placeholder="微信号 / QQ，登录后可查看"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="campus" className={labelClass}>
                面交地点
              </label>
              <input
                id="campus"
                value={form.campus}
                onChange={(event) => update("campus", event.target.value)}
                placeholder="例如：东区 · 图书馆"
                className={inputClass}
              />
            </div>
          </div>
          <p className="mt-3 flex items-start gap-1.5 text-[0.7rem] leading-5 text-muted">
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
            联系方式仅对登录用户可见。建议约在图书馆、食堂等公共场所面交。
          </p>
        </section>

        {error && (
          <p className="flex items-center gap-2 rounded-2xl border border-clay/20 bg-clay/10 px-4 py-3 text-sm text-clay">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-4 pb-2">
          <p className="text-xs text-muted">
            <span className="text-clay">*</span> 为必填项 · 发布即表示同意友善交易
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-medium text-cream shadow-[0_14px_30px_-16px_rgba(22,61,45,0.9)] transition-all hover:bg-brand-deep disabled:opacity-60"
          >
            {submitting ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {submitting ? "正在发布…" : "发布到集市"}
          </button>
        </div>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-24 space-y-4">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-semibold tracking-wide text-muted">实时预览</p>
            <span className="flex items-center gap-1 text-[0.65rem] text-muted">
              <span className="size-1.5 rounded-full bg-amber" /> 同学们看到的样子
            </span>
          </div>

          <div className="surface-card overflow-hidden rounded-[1.7rem] p-2.5">
            <ListingCover emoji={emoji} gradient={gradient} className="aspect-[4/3] w-full">
              <span className="absolute left-2.5 top-2.5 rounded-full bg-white/70 px-2 py-1 text-[0.68rem] font-medium text-ink-soft backdrop-blur">
                {CONDITIONS[form.condition]?.short ?? "九成新"}
              </span>
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/55 px-2 py-1 text-[0.65rem] font-medium text-ink-soft backdrop-blur-sm">
                {category?.emoji} {category?.name ?? "未选择分类"}
              </span>
            </ListingCover>
            <div className="px-2 pb-2 pt-3">
              <p className="line-clamp-2 min-h-11 text-sm font-medium leading-6">
                {form.title || "给闲置起一个清晰的名字"}
              </p>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="font-serif text-sm font-semibold text-clay">¥</span>
                <span className="font-serif text-2xl font-bold text-clay">
                  {form.price ? formatPrice(Number(form.price)) : "0"}
                </span>
                {form.originalPrice ? (
                  <span className="text-xs text-muted line-through">
                    ¥{formatPrice(Number(form.originalPrice))}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-dashed border-brand/25 bg-brand-soft/30 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-deep">
              <Sparkles className="size-3.5" /> 发布小贴士
            </p>
            <ul className="mt-2 space-y-1.5 text-[0.72rem] leading-5 text-ink-soft">
              <li>· 标题写清「品牌 + 型号 + 关键规格」</li>
              <li>· 如实描述瑕疵，能减少一半沟通成本</li>
              <li>· 约在图书馆、食堂等公共区域面交</li>
            </ul>
          </div>
        </div>
      </aside>
    </form>
  );
}
