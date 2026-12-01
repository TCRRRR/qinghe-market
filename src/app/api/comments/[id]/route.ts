import { prisma } from "@/lib/prisma";
import { ok, fail, handleError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("请先登录后再操作", 401);

    const { id } = await params;
    const comment = await prisma.comment.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });
    if (!comment) return fail("留言已经不存在了", 404);
    if (comment.authorId !== user.id && user.role !== "ADMIN") {
      return fail("只能删除自己的留言", 403);
    }

    await prisma.comment.delete({ where: { id } });
    return ok({ id });
  } catch (error) {
    return handleError(error);
  }
}
