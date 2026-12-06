import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const now = new Date().toISOString();

    withDbRetry((db) => {
      const upsert = db.prepare(
        "INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)"
      );
      if (body.commissionPercent !== undefined) {
        const pct = Math.min(50, Math.max(0, Number(body.commissionPercent)));
        upsert.run("commission_percent", String(pct), now);
      }
      if (body.gatewayFeePercent !== undefined) {
        const pct = Math.min(10, Math.max(0, Number(body.gatewayFeePercent)));
        upsert.run("gateway_fee_percent", String(pct), now);
      }
      if (body.paymentMode === "sandbox" || body.paymentMode === "razorpay" || body.paymentMode === "paytm") {
        upsert.run("payment_mode", String(body.paymentMode), now);
      }
      if (typeof body.razorpayKeyId === "string" && body.razorpayKeyId.trim()) {
        upsert.run("razorpay_key_id", body.razorpayKeyId.trim(), now);
      }
      if (typeof body.razorpayKeySecret === "string" && body.razorpayKeySecret.trim()) {
        upsert.run("razorpay_key_secret", body.razorpayKeySecret.trim(), now);
      }
      if (typeof body.paytmMid === "string" && body.paytmMid.trim()) {
        upsert.run("paytm_mid", body.paytmMid.trim(), now);
      }
      if (typeof body.paytmMerchantKey === "string" && body.paytmMerchantKey.trim()) {
        upsert.run("paytm_merchant_key", body.paytmMerchantKey.trim(), now);
      }
      if (body.paytmEnv === "staging" || body.paytmEnv === "production") {
        upsert.run("paytm_env", body.paytmEnv, now);
      }
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not save settings" }, { status: 400 });
  }
}
