import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSessionForUser,
  verifyPassword,
} from "@/lib/auth";
import { withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!getMentorEngine().allowRate(`login:${ip}`).allowed) {
    return NextResponse.json(
      { error: "Too many login attempts" },
      { status: 429 },
    );
  }

  try {
    const body = await req.json();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";
    if (!password || password.length > 256 || body.provider === "google")
      return NextResponse.json(
        { error: "Sign in with your email and password." },
        { status: 400 },
      );
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Valid email is required" },
        { status: 400 },
      );
    }

    let userRow = withDbRetry((db) =>
      db
        .prepare(
          "SELECT id, name, email, password_hash, role, goal, created_at FROM users WHERE email = ?",
        )
        .get(email),
    ) as
      | {
          id: string;
          name: string;
          email: string;
          password_hash: string;
          role: string;
          goal: string;
          created_at: string;
        }
      | undefined;

    if (
      !userRow ||
      ["usr_admin_tfm", "usr_mentor_sachin"].includes(userRow.id) ||
      !verifyPassword(password, userRow.password_hash)
    )
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    const { cookieValue, expiresAt } = createSessionForUser(userRow.id);
    const res = NextResponse.json({
      ok: true,
      user: {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        role: userRow.role,
        goal: userRow.goal,
        createdAt: userRow.created_at,
      },
    });
    attachSessionCookie(res, cookieValue, expiresAt);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 },
    );
  }
}
