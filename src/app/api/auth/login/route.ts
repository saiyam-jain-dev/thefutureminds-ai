import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  attachSessionCookie,
  createSessionForUser,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!getMentorEngine().allowRate(`login:${ip}`).allowed) {
    return NextResponse.json({ error: "Too many login attempts" }, { status: 429 });
  }

  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "").trim();
    const password = body.password ? String(body.password) : "";
    const provider = body.provider === "google" ? "google" : "email";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Valid email is required" }, { status: 400 });
    }

    let userRow = withDbRetry((db) =>
      db
        .prepare("SELECT id, name, email, password_hash, role, goal, created_at FROM users WHERE email = ?")
        .get(email)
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

    if (!userRow) {
      if (provider === "google" || !password) {
        // Quick onboarding sign-in if signing in via quick email/Google button
        const id = `usr_${crypto.randomBytes(8).toString("hex")}`;
        const now = new Date().toISOString();
        const derivedName = name || email.split("@")[0].replace(/[^a-zA-Z0-9]/g, " ") || "Learner";
        const defaultHash = hashPassword(password || crypto.randomBytes(12).toString("hex"));
        withDbRetry((db) => {
          db.prepare(
            "INSERT INTO users (id, name, email, password_hash, role, goal, created_at) VALUES (?, ?, ?, ?, 'mentee', 'AI & Tech Career Growth', ?)"
          ).run(id, derivedName, email, defaultHash, now);
        });
        userRow = {
          id,
          name: derivedName,
          email,
          password_hash: defaultHash,
          role: "mentee",
          goal: "AI & Tech Career Growth",
          created_at: now,
        };
      } else {
        return NextResponse.json({ error: "Account not found. Please register first." }, { status: 401 });
      }
    } else if (provider !== "google" && password && !verifyPassword(password, userRow.password_hash)) {
      return NextResponse.json({ error: "Incorrect password" }, { status: 401 });
    }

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
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
