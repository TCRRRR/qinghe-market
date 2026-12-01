import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "昵称至少 2 个字符")
    .max(20, "昵称最多 20 个字符"),
  email: z.string().trim().toLowerCase().email("请输入有效的邮箱地址"),
  password: z.string().min(6, "密码至少 6 位").max(64, "密码最多 64 位"),
  campus: z.string().trim().max(30, "校区名称过长").optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("请输入有效的邮箱地址"),
  password: z.string().min(1, "请输入密码"),
});

export const listingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "标题至少 2 个字符")
    .max(40, "标题最多 40 个字符"),
  description: z
    .string()
    .trim()
    .min(10, "描述至少 10 个字符，方便同学了解物品")
    .max(1000, "描述最多 1000 个字符"),
  price: z.coerce
    .number({ invalid_type_error: "请输入价格" })
    .int("价格需为整数")
    .min(0, "价格不能为负数")
    .max(99999, "价格超出范围"),
  originalPrice: z.coerce.number().int().min(0).max(999999).optional(),
  categoryId: z.string().trim().min(1, "请选择分类"),
  condition: z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR"], {
    errorMap: () => ({ message: "请选择成色" }),
  }),
  emoji: z.string().trim().min(1).max(8).default("📦"),
  gradient: z.coerce.number().int().min(0).max(7).default(0),
  tags: z.string().trim().max(120, "标签过长").optional().default(""),
  contact: z.string().trim().max(60, "联系方式过长").optional().default(""),
  campus: z.string().trim().max(30).optional().default(""),
});

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "说点什么吧")
    .max(300, "评论最多 300 字"),
  parentId: z.string().trim().optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "昵称至少 2 个字符").max(20, "昵称最多 20 个字符"),
  avatar: z.string().trim().min(1).max(8),
  campus: z.string().trim().max(30).optional().default(""),
  bio: z.string().trim().max(120, "简介最多 120 字").optional().default(""),
});
