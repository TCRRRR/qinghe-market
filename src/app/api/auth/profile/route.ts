import { prisma } from "@/lib/prisma";
import { ok, handleError, fail } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { profileSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("请先登录后再操作", 401);

    const data = profileSchema.parse(await request.json());
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: data.name,
        avatar: data.avatar,
        campus: data.campus || "青禾大学",
        bio: data.bio ?? "",
      },
      select: { id: true, name: true, avatar: true, campus: true, bio: true },
    });
    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}
