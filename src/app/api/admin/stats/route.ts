import { prisma } from "@/lib/prisma";
import { ok, fail, handleError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("请先登录", 401);
    if (user.role !== "ADMIN") return fail("没有管理员权限", 403);

    const [
      userCount,
      listingCount,
      availableCount,
      soldCount,
      favoriteCount,
      commentCount,
      viewsAgg,
      recentListings,
      recentUsers,
    ] = await prisma.$transaction([
      prisma.user.count(),
      prisma.listing.count(),
      prisma.listing.count({ where: { status: "AVAILABLE" } }),
      prisma.listing.count({ where: { status: "SOLD" } }),
      prisma.favorite.count(),
      prisma.comment.count(),
      prisma.listing.aggregate({ _sum: { views: true } }),
      prisma.listing.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: {
          seller: { select: { name: true, avatar: true } },
          category: { select: { name: true } },
        },
      }),
      prisma.user.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          role: true,
          createdAt: true,
          _count: { select: { listings: true } },
        },
      }),
    ]);

    return ok({
      stats: {
        users: userCount,
        listings: listingCount,
        available: availableCount,
        sold: soldCount,
        favorites: favoriteCount,
        comments: commentCount,
        views: viewsAgg._sum.views ?? 0,
      },
      recentListings,
      recentUsers,
    });
  } catch (error) {
    return handleError(error);
  }
}
