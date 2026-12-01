import { prisma } from "@/lib/prisma";
import { ok, fail, handleError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("登录后才能收藏哦", 401);

    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!listing) return fail("这件好物已经不存在了", 404);

    const existing = await prisma.favorite.findUnique({
      where: { userId_listingId: { userId: user.id, listingId: id } },
    });

    const favorited = await prisma.$transaction(async (tx) => {
      if (existing) {
        await tx.favorite.delete({
          where: { userId_listingId: { userId: user.id, listingId: id } },
        });
        return false;
      }
      await tx.favorite.create({
        data: { userId: user.id, listingId: id },
      });
      return true;
    });

    const count = await prisma.favorite.count({ where: { listingId: id } });
    return ok({ favorited, count });
  } catch (error) {
    return handleError(error);
  }
}
