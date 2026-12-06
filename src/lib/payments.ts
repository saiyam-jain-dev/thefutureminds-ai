import crypto from "node:crypto";
import { withDbRetry } from "./db";

export interface GatewayConfig {
  mode: "sandbox" | "razorpay" | "paytm";
  razorpayKeyId: string;
  razorpayKeySecret: string;
  paytmMid: string;
  paytmMerchantKey: string;
  paytmEnv: "staging" | "production";
}

export function getGatewayConfig(): GatewayConfig {
  const settings = withDbRetry((db) =>
    db
      .prepare("SELECT key, value FROM platform_settings WHERE key IN ('payment_mode','razorpay_key_id','razorpay_key_secret','paytm_mid','paytm_merchant_key','paytm_env')")
      .all()
  ) as { key: string; value: string }[];

  const map = new Map(settings.map((s) => [String(s.key), String(s.value)]));
  const razorpayKeyId = process.env.RAZORPAY_KEY_ID || map.get("razorpay_key_id") || "";
  const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET || map.get("razorpay_key_secret") || "";
  const paytmMid = process.env.PAYTM_MID || map.get("paytm_mid") || "";
  const paytmMerchantKey = process.env.PAYTM_MERCHANT_KEY || map.get("paytm_merchant_key") || "";
  const paytmEnv = (map.get("paytm_env") === "production" ? "production" : "staging") as "staging" | "production";

  let mode: GatewayConfig["mode"] = "sandbox";
  const dbMode = map.get("payment_mode");
  if (dbMode === "razorpay" && razorpayKeyId && razorpayKeySecret) mode = "razorpay";
  else if (dbMode === "paytm" && paytmMid && paytmMerchantKey) mode = "paytm";

  return {
    mode,
    razorpayKeyId,
    razorpayKeySecret,
    paytmMid,
    paytmMerchantKey,
    paytmEnv,
  };
}

/**
 * Create real Razorpay Order via https://api.razorpay.com/v1/orders
 */
export async function createLiveRazorpayOrder(params: {
  amountPaise: number;
  receipt: string;
  notes: Record<string, string>;
  keyId: string;
  keySecret: string;
}): Promise<{ id: string; entity: string; amount: number; currency: string; status: string }> {
  const auth = Buffer.from(`${params.keyId}:${params.keySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: "INR",
      receipt: params.receipt.slice(0, 40),
      notes: params.notes,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.description || "Razorpay order API failed");
  }
  return data;
}

export function verifyRazorpaySignatureWithSecret(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string
): boolean {
  const expected = crypto.createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Official Paytm AES-128-CBC / SHA-256 Checksum & InitiateTransaction helper
 */
const PAYTM_IV = "@@@@&&&&####$$$$";

export function encryptPaytm(input: string, key: string): string {
  const cipher = crypto.createCipheriv("aes-128-cbc", key.slice(0, 16), PAYTM_IV);
  let encrypted = cipher.update(input, "utf8", "base64");
  encrypted += cipher.final("base64");
  return encrypted;
}

export function generatePaytmSignature(payload: string, key: string): string {
  const salt = crypto.randomBytes(2).toString("hex");
  const hash = crypto.createHash("sha256").update(`${payload}|${salt}`).digest("hex");
  return encryptPaytm(`${hash}${salt}`, key);
}

export async function createLivePaytmOrder(params: {
  mid: string;
  merchantKey: string;
  env: "staging" | "production";
  orderId: string;
  amountRupees: number;
  customerId: string;
  callbackUrl: string;
}): Promise<{ txnToken: string }> {
  const host =
    params.env === "production" ? "https://securegw.paytm.in" : "https://securegw-stage.paytm.in";
  const bodyObj = {
    requestType: "Payment",
    mid: params.mid,
    websiteName: params.env === "production" ? "DEFAULT" : "WEBSTAGING",
    orderId: params.orderId,
    callbackUrl: params.callbackUrl,
    txnAmount: {
      value: params.amountRupees.toFixed(2),
      currency: "INR",
    },
    userInfo: {
      custId: params.customerId.slice(0, 64),
    },
  };
  const bodyStr = JSON.stringify(bodyObj);
  const signature = generatePaytmSignature(bodyStr, params.merchantKey);

  const res = await fetch(
    `${host}/theia/api/v1/initiateTransaction?mid=${encodeURIComponent(params.mid)}&orderId=${encodeURIComponent(params.orderId)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        head: { signature },
        body: bodyObj,
      }),
    }
  );
  const data = await res.json();
  if (!res.ok || !data?.body?.txnToken) {
    throw new Error(data?.body?.resultInfo?.resultMsg || "Paytm initiateTransaction failed");
  }
  return { txnToken: String(data.body.txnToken) };
}
