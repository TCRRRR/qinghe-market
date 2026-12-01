export const SITE = {
  name: "青禾集市",
  slogan: "让闲置，再发芽。",
  description:
    "青禾集市是面向大学校园的闲置交易社区，让每一件用不上的好物，都能在隔壁宿舍重新发芽。",
  campus: "青禾大学",
};

/** 封面渐变色板（根据 listing.gradient 取模） */
export const GRADIENTS = [
  { from: "#e6eedd", to: "#bdd4b3", ink: "#2c4a35", ring: "#ffffff66" },
  { from: "#fbe7d8", to: "#f2c6a9", ink: "#8a4a2b", ring: "#ffffff70" },
  { from: "#e2edf3", to: "#b7d3e3", ink: "#2d4f66", ring: "#ffffff70" },
  { from: "#ece6f2", to: "#d2c4e3", ink: "#4c3f68", ring: "#ffffff70" },
  { from: "#f8efd3", to: "#ecd795", ink: "#6b5716", ring: "#ffffff70" },
  { from: "#f7e3e3", to: "#e9bcbc", ink: "#7a3a3a", ring: "#ffffff70" },
  { from: "#e0efe8", to: "#b0d6c6", ink: "#245443", ring: "#ffffff70" },
  { from: "#efe7dc", to: "#dcc9af", ink: "#5b4632", ring: "#ffffff70" },
] as const;

export function gradientOf(index: number) {
  return GRADIENTS[((index % GRADIENTS.length) + GRADIENTS.length) % GRADIENTS.length];
}

export const CONDITIONS: Record<
  string,
  { label: string; short: string; className: string }
> = {
  NEW: {
    label: "全新未拆",
    short: "全新",
    className: "bg-[#e4efe6] text-[#276041] border-[#c8ddce]",
  },
  LIKE_NEW: {
    label: "几乎全新",
    short: "近新",
    className: "bg-[#e8f0f5] text-[#2d5b78] border-[#cbdeea]",
  },
  GOOD: {
    label: "轻微使用",
    short: "九成新",
    className: "bg-[#f6efdc] text-[#7a6323] border-[#e7d9b6]",
  },
  FAIR: {
    label: "使用痕迹",
    short: "七成新",
    className: "bg-[#f3e6e2] text-[#8a4a3a] border-[#e4cec6]",
  },
};

export const STATUSES: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  AVAILABLE: {
    label: "在售",
    className: "bg-[#e4efe6] text-[#276041] border-[#c8ddce]",
    dot: "#3c7d5a",
  },
  RESERVED: {
    label: "已预订",
    className: "bg-[#f6efdc] text-[#7a6323] border-[#e7d9b6]",
    dot: "#b98a2e",
  },
  SOLD: {
    label: "已售出",
    className: "bg-[#ecebe6] text-[#71756c] border-[#dcdaD2]",
    dot: "#8b8f86",
  },
};

export const SORTS = [
  { value: "newest", label: "最新发布" },
  { value: "popular", label: "最多人看" },
  { value: "price-asc", label: "价格从低到高" },
  { value: "price-desc", label: "价格从高到低" },
] as const;

export const EMOJI_CHOICES = [
  "📚", "💻", "🖥️", "⌨️", "🖱️", "🎧", "📱", "🔋", "📷", "📖",
  "🚲", "🛹", "🏀", "🏸", "🎸", "🎹", "🎨", "🎤", "⛺", "🧘",
  "🪑", "💡", "🧺", "🧴", "🍳", "☕", "🧸", "🧳", "🪞", "🪴",
  "👟", "🧥", "🔧", "🎓", "📦", "✨",
] as const;

export const PAGE_SIZE = 12;

export function formatPrice(value: number) {
  return value.toLocaleString("zh-CN");
}

export function formatDate(input: Date | string) {
  const date = typeof input === "string" ? new Date(input) : input;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function timeAgo(input: Date | string) {
  const date = typeof input === "string" ? new Date(input) : input;
  const diff = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return "刚刚";
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`;
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`;
  if (diff < 7 * day) return `${Math.floor(diff / day)} 天前`;
  if (diff < 30 * day) return `${Math.floor(diff / (7 * day))} 周前`;
  return formatDate(date);
}

export function parseTags(tags: string) {
  return tags
    .split(/[,，#\s]+/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 6);
}

export function initials(name: string) {
  return name.trim().slice(0, 1).toUpperCase();
}
