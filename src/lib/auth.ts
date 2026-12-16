import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "./db";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  goal: string;
  createdAt: string;
}

const SESSION_COOKIE = "tfm_session";
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(48).toString("hex");
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signToken(rawToken: string): string {
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(rawToken)
    .digest("hex");
  return `${rawToken}.${sig}`;
}

function verifySignedToken(signed: string): string | null {
  const dot = signed.lastIndexOf(".");
  if (dot <= 0) return null;
  const rawToken = signed.slice(0, dot);
  const sigHex = signed.slice(dot + 1);
  const expectedHex = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(rawToken)
    .digest("hex");
  const a = Buffer.from(sigHex, "utf8");
  const b = Buffer.from(expectedHex, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return rawToken;
}

export function createSessionForUser(userId: string): {
  cookieValue: string;
  expiresAt: string;
} {
  const rawToken = crypto.randomBytes(24).toString("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS).toISOString();
  withDbRetry((db) => {
    db.prepare(
      "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
    ).run(rawToken, userId, expiresAt, now.toISOString());
  });
  return { cookieValue: signToken(rawToken), expiresAt };
}

export function attachSessionCookie(
  res: NextResponse,
  cookieValue: string,
  expiresAt: string,
): void {
  res.cookies.set(SESSION_COOKIE, cookieValue, {
    httpOnly: true,
    secure: process.env.VERCEL === "1",
    sameSite: "lax",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.VERCEL === "1",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function revokeSessionToken(signedCookie: string | undefined): void {
  if (!signedCookie) return;
  const rawToken = verifySignedToken(signedCookie);
  if (!rawToken) return;
  withDbRetry((db) => {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(rawToken);
  });
}

export function getUserFromCookieValue(
  signedCookie: string | undefined,
): AuthUser | null {
  if (!signedCookie) return null;
  const rawToken = verifySignedToken(signedCookie);
  if (!rawToken) return null;

  return withDbRetry((db) => {
    const row = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.role, u.goal, u.created_at, s.expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token = ?`,
      )
      .get(rawToken) as
      | {
          id: string;
          name: string;
          email: string;
          role: string;
          goal: string;
          created_at: string;
          expires_at: string;
        }
      | undefined;

    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      db.prepare("DELETE FROM sessions WHERE token = ?").run(rawToken);
      return null;
    }

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      goal: row.goal,
      createdAt: row.created_at,
    };
  });
}

export async function getRequestSessionUser(
  req?: NextRequest,
): Promise<AuthUser | null> {
  if (req) {
    return getUserFromCookieValue(req.cookies.get(SESSION_COOKIE)?.value);
  }
  try {
    const jar = await cookies();
    return getUserFromCookieValue(jar.get(SESSION_COOKIE)?.value);
  } catch {
    return null;
  }
}
