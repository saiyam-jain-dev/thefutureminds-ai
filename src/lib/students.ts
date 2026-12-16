import { neon } from "@neondatabase/serverless";
import { createHmac } from "node:crypto";
import type { NextRequest } from "next/server";
export function students() {
  if (!process.env.DATABASE_URL || !process.env.SESSION_SECRET)
    throw new Error("Account storage missing");
  return neon(process.env.DATABASE_URL);
}
export async function increment(bucket: string, seconds: number) {
  const sql = students();
  const [limit] = await sql`
 INSERT INTO future_minds.usage_limits AS l(bucket,resets_at,attempts)
 VALUES(${bucket}, now()+make_interval(secs => ${seconds}::double precision),1)
 ON CONFLICT(bucket) DO UPDATE SET
 attempts=CASE WHEN l.resets_at<=now() THEN 1 ELSE l.attempts+1 END,
 resets_at=CASE WHEN l.resets_at<=now() THEN excluded.resets_at ELSE l.resets_at END
 RETURNING attempts`;
  return Number(limit.attempts);
}
export async function allowAuth(req: NextRequest, scope: string) {
  const ip =
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "local";
  const key = createHmac("sha256", process.env.SESSION_SECRET!)
    .update(ip)
    .digest("hex");
  return (await increment(scope + ":" + key, 600)) <= 24;
}
