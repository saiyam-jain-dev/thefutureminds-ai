import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSessionForUser,
  hashPassword,
} from "@/lib/auth";
import { allowAuth } from "@/lib/students";

export async function POST(req: NextRequest) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return NextResponse.json({ error: "Expected JSON." }, { status: 400 });
  try {
    if (!(await allowAuth(req, "register")))
      return NextResponse.json(
        { error: "Too many requests. Try again later." },
        { status: 429 },
      );
    const body = await req.json().catch(() => ({}));
    const name = String(body.name || "").trim();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";
    const role = "mentee";
    const goal = "Placement preparation";
    const phone = String(body.phone || "").replace(/[ ()-]/g, "");
    if (
      !/^\+?[0-9]{8,15}$/.test(phone) ||
      name.length > 100 ||
      email.length > 254
    )
      return NextResponse.json(
        { error: "Check your phone number and contact details." },
        { status: 400 },
      );

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Valid name and email address are required" },
        { status: 400 },
      );
    }

    if (password.length < 8 || password.length > 256) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 },
      );
    }

    const id = "usr_" + crypto.randomUUID();
    const now = new Date().toISOString();
    const session = await createSessionForUser(id, {
      name,
      email,
      phone,
      hash: hashPassword(password),
    });
    if (!session)
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 },
      );
    const { cookieValue, expiresAt } = session;
    const res = NextResponse.json({
      ok: true,
      user: { id, name, email, role, goal, createdAt: now },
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
