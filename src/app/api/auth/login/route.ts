import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, handleError } from "@/lib/api";
import { loginSchema } from "@/lib/validators";
import {
  createSessionToken,
  SESSION_COOKIE,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = loginSchema.parse(body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (!user || !(await verifyPassword(data.password, user.password))) {
      return fail("邮箱或密码不正确", 401);
    }

    const token = await createSessionToken(user);
    const response = NextResponse.json({
      ok: true,
      data: { id: user.id, name: user.name, role: user.role },
    });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return response;
  } catch (error) {
    return handleError(error);
  }
}
