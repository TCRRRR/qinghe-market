import { prisma } from "@/lib/prisma";
import { ok, fail, handleError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { commentSchema } from "@/lib/validators";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("登录后才能留言", 401);

    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: { id },
      select: { id: true, sellerId: true },
    });
    if (!listing) return fail("这件好物已经不存在了", 404);

    const data = commentSchema.parse(await request.json());

    if (data.parentId) {
      const parent = await prisma.comment.findUnique({
        where: { id: data.parentId },
        select: { listingId: true, parentId: true },
      });
      if (!parent || parent.listingId !== id) {
        return fail("回复的留言不存在", 422);
      }
      if (parent.parentId) {
        return fail("只支持一级回复哦", 422);
      }
    }

    const comment = await prisma.comment.create({
      data: {
        content: data.content,
        listingId: id,
        authorId: user.id,
        parentId: data.parentId || null,
      },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
      },
    });

    return ok(comment, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
