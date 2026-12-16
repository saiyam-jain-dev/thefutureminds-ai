import { NextRequest, NextResponse } from "next/server";
import { getRequestSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await getRequestSessionUser(req);
  return NextResponse.json({ user }, { headers: { "Cache-Control": "private, no-store" } });
}
