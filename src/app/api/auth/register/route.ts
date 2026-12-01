import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fail, handleError } from "@/lib/api";
import { registerSchema } from "@/lib/validators";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    const exists = await prisma.user.findUnique({
      where: { email: data.email },
      select: { id: true },
    });
    if (exists) {
      return fail("这个邮箱已经注册过啦，直接登录试试", 409);
    }

    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password: await hashPassword(data.password),
        campus: data.campus?.trim() || "青禾大学",
        avatar: "🌱",
      },
      select: { id: true, email: true, name: true, avatar: true, role: true },
    });

    const token = await createSessionToken(user);
    const response = NextResponse.json({
      ok: true,
      data: { id: user.id, name: user.name, email: user.email },
    });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return response;
  } catch (error) {
    return handleError(error);
  }
}
