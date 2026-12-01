type ClassName = string | number | false | null | undefined;

/** 轻量的 className 合并工具（无需额外依赖） */
export function cn(...inputs: ClassName[]) {
  return inputs.filter(Boolean).join(" ");
}
