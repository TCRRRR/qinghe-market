"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Pencil, X } from "lucide-react";
import { EMOJI_CHOICES } from "@/lib/constants";
import { cn } from "@/lib/cn";

export function ProfileEditor({
  user,
}: {
  user: { name: string; avatar: string; campus: string; bio: string };
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar);
  const [campus, setCampus] = useState(user.campus);
  const [bio, setBio] = useState(user.bio);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, avatar, campus, bio }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "保存失败");
      setOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream px-3.5 py-2 text-xs font-medium text-ink-soft transition-colors hover:border-brand/40 hover:text-brand"
      >
        <Pencil className="size-3.5" /> 编辑资料
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/40 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="编辑个人资料"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-t-[2rem] border border-line bg-cream p-6 shadow-2xl sm:rounded-[2rem]">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold">编辑资料</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-8 place-items-center rounded-full border border-line text-muted hover:text-ink"
                aria-label="关闭"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={save} className="mt-5 space-y-4">
              <div>
                <span className="mb-2 block text-xs font-semibold text-ink-soft">选择头像</span>
                <div className="grid grid-cols-10 gap-1.5">
                  {EMOJI_CHOICES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setAvatar(item)}
                      className={cn(
                        "grid aspect-square place-items-center rounded-lg text-lg transition-all",
                        avatar === item
                          ? "bg-brand-soft ring-2 ring-brand/40"
                          : "bg-white/60 hover:bg-white",
                      )}
                      aria-label={`选择头像 ${item}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="profile-name" className="mb-2 block text-xs font-semibold text-ink-soft">
                  昵称
                </label>
                <input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={20}
                  className="h-11 w-full rounded-xl border border-line bg-white/75 px-3.5 text-sm outline-none focus:border-brand/60 focus:ring-4 focus:ring-brand/10"
                  required
                />
              </div>

              <div>
                <label htmlFor="profile-campus" className="mb-2 block text-xs font-semibold text-ink-soft">
                  院系 / 校区
                </label>
                <input
                  id="profile-campus"
                  value={campus}
                  onChange={(event) => setCampus(event.target.value)}
                  maxLength={30}
                  placeholder="例如：计算机学院 · 东区"
                  className="h-11 w-full rounded-xl border border-line bg-white/75 px-3.5 text-sm outline-none focus:border-brand/60 focus:ring-4 focus:ring-brand/10"
                />
              </div>

              <div>
                <label htmlFor="profile-bio" className="mb-2 block text-xs font-semibold text-ink-soft">
                  一句话简介
                </label>
                <textarea
                  id="profile-bio"
                  value={bio}
                  onChange={(event) => setBio(event.target.value)}
                  maxLength={120}
                  rows={2}
                  className="w-full resize-none rounded-xl border border-line bg-white/75 px-3.5 py-2.5 text-sm leading-6 outline-none focus:border-brand/60 focus:ring-4 focus:ring-brand/10"
                />
              </div>

              {error && <p className="text-xs text-clay">{error}</p>}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full border border-line px-4 py-2 text-sm text-ink-soft"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2 text-sm font-medium text-cream disabled:opacity-60"
                >
                  {saving && <Loader2 className="size-3.5 animate-spin" />}
                  保存修改
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
