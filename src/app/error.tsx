"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg items-center px-5">
      <div className="surface-card w-full rounded-[2rem] p-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-clay/10 text-clay">
          <AlertTriangle className="size-6" />
        </span>
        <h1 className="mt-5 font-serif text-2xl font-bold">页面出了点小状况</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          可能是网络波动或数据库暂时没响应。稍等一下，再试一次。
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-cream"
        >
          <RotateCcw className="size-4" /> 重新加载
        </button>
      </div>
    </div>
  );
}
