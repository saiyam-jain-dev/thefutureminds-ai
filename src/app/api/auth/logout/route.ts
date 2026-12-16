import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, revokeSessionToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const token = req.cookies.get("tfm_session")?.value;
  await revokeSessionToken(token);
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
