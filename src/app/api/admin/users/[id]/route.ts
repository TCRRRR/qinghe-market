import { prisma } from "@/lib/prisma";
import { ok, fail, handleError } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const admin = await getCurrentUser();
    if (!admin) return fail("请先登录", 401);
    if (admin.role !== "ADMIN") return fail("没有管理员权限", 403);

    const { id } = await params;
    if (id === admin.id) return fail("不能修改自己的角色", 422);

    const body = await request.json();
    const role = body.role;
    if (role !== "USER" && role !== "ADMIN") return fail("无效的角色", 422);

    const updated = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, role: true },
    });
    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}
