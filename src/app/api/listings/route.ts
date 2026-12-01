import { prisma } from "@/lib/prisma";
import { ok, fail, handleError, getPageParam } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { listingSchema } from "@/lib/validators";
import { PAGE_SIZE } from "@/lib/constants";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") ?? "").trim();
    const category = (searchParams.get("category") ?? "").trim();
    const sort = searchParams.get("sort") ?? "newest";
    const page = getPageParam(searchParams.get("page"));
    const includeSold = searchParams.get("includeSold") === "1";

    const where: Prisma.ListingWhereInput = {
      ...(includeSold ? {} : { status: { not: "SOLD" } }),
      ...(category ? { category: { slug: category } } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { description: { contains: q } },
              { tags: { contains: q } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.ListingOrderByWithRelationInput =
      sort === "popular"
        ? { views: "desc" }
        : sort === "price-asc"
          ? { price: "asc" }
          : sort === "price-desc"
            ? { price: "desc" }
            : { createdAt: "desc" };

    const [total, listings] = await prisma.$transaction([
      prisma.listing.count({ where }),
      prisma.listing.findMany({
        where,
        orderBy: [{ status: "asc" }, orderBy],
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        include: {
          seller: { select: { id: true, name: true, avatar: true } },
          category: { select: { name: true, slug: true, emoji: true } },
          _count: { select: { favorites: true, comments: true } },
        },
      }),
    ]);

    return ok({
      listings,
      pagination: {
        page,
        pageSize: PAGE_SIZE,
        total,
        totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      },
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("请先登录后再发布", 401);

    const data = listingSchema.parse(await request.json());

    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
      select: { id: true },
    });
    if (!category) return fail("分类不存在，请刷新后重试", 422);

    const listing = await prisma.listing.create({
      data: {
        title: data.title,
        description: data.description,
        price: data.price,
        originalPrice: data.originalPrice || null,
        condition: data.condition,
        emoji: data.emoji || "📦",
        gradient: data.gradient,
        tags: data.tags ?? "",
        contact: data.contact ?? "",
        campus: data.campus || user.campus,
        sellerId: user.id,
        categoryId: category.id,
      },
      include: {
        seller: { select: { id: true, name: true, avatar: true } },
        category: { select: { name: true, slug: true, emoji: true } },
      },
    });

    return ok(listing, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
