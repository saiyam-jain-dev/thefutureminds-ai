import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSessionForUser,
  verifyPassword,
} from "@/lib/auth";
import { allowAuth, students } from "@/lib/students";

export async function POST(req: NextRequest) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return NextResponse.json({ error: "Expected JSON." }, { status: 400 });
  try {
    if (!(await allowAuth(req, "login")))
      return NextResponse.json(
        { error: "Too many requests. Try again later." },
        { status: 429 },
      );
    const body = await req.json().catch(() => ({}));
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

    const [userRow] =
      await students()`SELECT id,name,email,password_hash,created_at FROM future_minds.users WHERE email=${email}`;
    if (!userRow || !verifyPassword(password, userRow.password_hash))
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 },
      );
    const { cookieValue, expiresAt } = (await createSessionForUser(
      userRow.id,
    ))!;
    const res = NextResponse.json({
      ok: true,
      user: {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        role: "mentee",
        goal: "Placement preparation",
        createdAt: userRow.created_at,
      },
    });
    attachSessionCookie(res, cookieValue, expiresAt);
    return res;
  } catch {
    return NextResponse.json(
      { error: "Account service temporarily unavailable." },
      { status: 503 },
    );
  }
}
