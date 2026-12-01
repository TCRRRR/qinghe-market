import { prisma } from "@/lib/prisma";
import { ok, fail, handleError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { STATUSES } from "@/lib/constants";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            avatar: true,
            campus: true,
            createdAt: true,
          },
        },
        category: true,
        _count: { select: { favorites: true, comments: true } },
      },
    });
    if (!listing) return fail("这件好物已经不存在了", 404);
    // 联系方式属于隐私信息，只对登录用户、在服务端渲染的详情页展示
    const { contact: _contact, ...safe } = listing;
    return ok(safe);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("请先登录后再操作", 401);

    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: { id },
      select: { id: true, sellerId: true },
    });
    if (!listing) return fail("这件好物已经不存在了", 404);

    const isOwner = listing.sellerId === user.id;
    const isAdmin = user.role === "ADMIN";
    if (!isOwner && !isAdmin) return fail("只能管理自己发布的内容", 403);

    const body = await request.json();
    const status = body.status;
    if (!status || !Object.hasOwn(STATUSES, status)) {
      return fail("无效的状态值", 422);
    }

    const updated = await prisma.listing.update({
      where: { id },
      data: { status },
      select: { id: true, status: true },
    });
    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("请先登录后再操作", 401);

    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: { id },
      select: { id: true, sellerId: true },
    });
    if (!listing) return fail("这件好物已经不存在了", 404);
    if (listing.sellerId !== user.id && user.role !== "ADMIN") {
      return fail("只能删除自己发布的内容", 403);
    }

    await prisma.listing.delete({ where: { id } });
    return ok({ id });
  } catch (error) {
    return handleError(error);
  }
}
