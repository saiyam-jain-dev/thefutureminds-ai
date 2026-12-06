import { NextRequest, NextResponse } from "next/server";
import { applyCouponToAmount } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim();
    const amountRupees = Math.max(1, Number(body.amountRupees || 99));
    const result = applyCouponToAmount(amountRupees, code);
    return NextResponse.json(result, { status: result.valid ? 200 : 400 });
  } catch {
    return NextResponse.json({ valid: false, message: "Invalid payload" }, { status: 400 });
  }
}
