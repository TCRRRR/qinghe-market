import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, error: message, ...extra }, { status });
}

export function handleError(error: unknown) {
  if (error instanceof ZodError) {
    const first = error.issues[0];
    return fail(first?.message ?? "提交的数据不合法", 422);
  }
  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return fail("请先登录后再操作", 401);
  }
  console.error("[api]", error);
  return fail("服务器开小差了，请稍后再试", 500);
}

export function getPageParam(value: string | null, fallback = 1) {
  const page = Number(value);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : fallback;
}
