import { prisma } from "@/lib/prisma";
import { ok, fail, handleError } from "@/lib/api";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const listing = await prisma.listing.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!listing) return fail("这件好物已经不存在了", 404);

    const updated = await prisma.listing.update({
      where: { id },
      data: { views: { increment: 1 } },
      select: { views: true },
    });
    return ok(updated);
  } catch (error) {
    return handleError(error);
  }
}
