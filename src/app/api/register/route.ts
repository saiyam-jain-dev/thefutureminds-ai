import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { attachSessionCookie, createSessionForUser, hashPassword } from "@/lib/auth";
import { withDbRetry } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const goal = String(body.goal || "Crack SDE / Fullstack Interviews").trim();
    const password = String(body.password || crypto.randomBytes(12).toString("hex"));

    if (!name || !email) {
      return NextResponse.json({ error: "Name and email are required" }, { status: 400 });
    }

    const existing = withDbRetry((db) =>
      db.prepare("SELECT id, name, email, role, goal, created_at FROM users WHERE email = ?").get(email)
    ) as
      | { id: string; name: string; email: string; role: string; goal: string; created_at: string }
      | undefined;

    let user = existing;
    if (!user) {
      const id = `usr_${crypto.randomBytes(8).toString("hex")}`;
      const now = new Date().toISOString();
      const pwHash = hashPassword(password);
      withDbRetry((db) => {
        db.prepare(
          "INSERT INTO users (id, name, email, password_hash, role, goal, created_at) VALUES (?, ?, ?, ?, 'mentee', ?, ?)"
        ).run(id, name, email, pwHash, goal, now);
      });
      user = { id, name, email, role: "mentee", goal, created_at: now };
    }

    const { cookieValue, expiresAt } = createSessionForUser(user.id);
    const res = NextResponse.json({ ok: true, user });
    attachSessionCookie(res, cookieValue, expiresAt);
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid registration payload" }, { status: 400 });
  }
}
