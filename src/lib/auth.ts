import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import { students } from "./students";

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

function digest(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createSessionForUser(
  userId: string,
  signup?: { name: string; email: string; phone: string; hash: string },
) {
  const sql = students();
  const rawToken = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  const tokenHash = digest(rawToken);
  if (signup) {
    const inserted = await sql`
    WITH created AS (
      INSERT INTO future_minds.users(id,name,email,phone,password_hash)
      VALUES(${userId},${signup.name},${signup.email},${signup.phone},${signup.hash})
      ON CONFLICT(email) DO NOTHING RETURNING id
    )
    INSERT INTO future_minds.sessions(token_hash,user_id,expires_at)
    SELECT ${tokenHash},id,${expiresAt} FROM created RETURNING user_id`;
    if (!inserted.length) return null;
  } else {
    await sql`INSERT INTO future_minds.sessions(token_hash,user_id,expires_at) VALUES(${tokenHash},${userId},${expiresAt})`;
  }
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

export async function revokeSessionToken(signedCookie: string | undefined) {
  const token = signedCookie && verifySignedToken(signedCookie);
  if (token)
    await students()`DELETE FROM future_minds.sessions WHERE token_hash=${digest(token)}`;
}

export async function getRequestSessionUser(
  req?: NextRequest,
): Promise<AuthUser | null> {
  const signed = (req?.cookies ?? (await cookies())).get(SESSION_COOKIE)?.value;
  const token = signed && verifySignedToken(signed);
  if (!token) return null;
  const [user] = await students()`
 SELECT u.id,u.name,u.email,u.created_at FROM future_minds.users u
 JOIN future_minds.sessions s ON u.id=s.user_id
 WHERE s.token_hash=${digest(token)} AND s.expires_at>now()`;
  return user
    ? {
        id: user.id,
        name: user.name,
        email: user.email,
        role: "mentee",
        goal: "Placement preparation",
        createdAt: user.created_at,
      }
    : null;
}
