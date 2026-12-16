import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSessionForUser,
  hashPassword,
} from "@/lib/auth";
import { withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!getMentorEngine().allowRate(`auth:${ip}`).allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const body = await req.json();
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

    const existing = withDbRetry((db) =>
      db.prepare("SELECT id FROM users WHERE email = ?").get(email),
    );
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in." },
        { status: 409 },
      );
    }

    const id = `usr_${crypto.randomBytes(8).toString("hex")}`;
    const now = new Date().toISOString();
    const passwordHash = hashPassword(password);

    withDbRetry((db) => {
      db.prepare(
        `INSERT INTO users (id, name, email, password_hash, role, goal, created_at, phone)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(id, name, email, passwordHash, role, goal, now, phone);
    });

    const { cookieValue, expiresAt } = createSessionForUser(id);
    const res = NextResponse.json({
      ok: true,
      user: { id, name, email, role, goal, createdAt: now },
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
