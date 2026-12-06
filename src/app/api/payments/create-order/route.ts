import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import {
  createLivePaytmOrder,
  createLiveRazorpayOrder,
  getGatewayConfig,
} from "@/lib/payments";
import {
  applyCouponToAmount,
  calculateCommissionSplit,
  GatewayProvider,
  getDynamicMentorBySlug,
  PaymentOrder,
  rowToOrder,
} from "@/lib/store";

export async function GET(req: NextRequest) {
  const email = new URL(req.url).searchParams.get("email")?.trim().toLowerCase();
  const rows = withDbRetry((db) =>
    email
      ? db.prepare("SELECT * FROM orders WHERE LOWER(user_email) = ? ORDER BY created_at DESC LIMIT 50").all(email)
      : db.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 50").all()
  );
  return NextResponse.json({ orders: rows.map(rowToOrder) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mentorSlug = String(body.mentorSlug || "");
    const gateway: GatewayProvider = body.gateway === "paytm" ? "paytm" : "razorpay";
    const serviceId = body.serviceId ? String(body.serviceId) : undefined;
    const couponCode = body.couponCode ? String(body.couponCode).trim() : "";
    const idempotencyKey = body.idempotencyKey ? String(body.idempotencyKey).trim() : undefined;
    const slotDay = body.slotDay ? String(body.slotDay) : undefined;
    const slotTime = body.slotTime ? String(body.slotTime) : undefined;
    const userEmail = String(body.userEmail || "").trim().toLowerCase();

    const mentor = getDynamicMentorBySlug(mentorSlug);
    if (!mentor) {
      return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
    }

    const gwCfg = getGatewayConfig();

    if (idempotencyKey) {
      const existingRow = withDbRetry((db) =>
        db.prepare("SELECT * FROM orders WHERE idempotency_key = ?").get(idempotencyKey)
      );
      if (existingRow) {
        const ord = rowToOrder(existingRow);
        return NextResponse.json({
          ok: true,
          idempotentReplay: true,
          order: {
            orderId: ord.orderId,
            txnToken: ord.txnToken,
            gateway: ord.gateway,
            checkoutMode:
              ord.gateway === "razorpay" && gwCfg.mode === "razorpay"
                ? "live-razorpay"
                : ord.gateway === "paytm" && gwCfg.mode === "paytm"
                  ? "live-paytm"
                  : "sandbox",
            keyId:
              ord.gateway === "paytm"
                ? gwCfg.paytmMid || "TFM_TEST_MID_2026"
                : gwCfg.razorpayKeyId || "rzp_test_tfm91A7xK2m",
            amountPaise: ord.amountPaise,
            amountRupees: ord.amountRupees,
            discountRupees: ord.discountRupees,
            couponCode: ord.couponCode,
            currency: ord.currency,
            mentorName: ord.mentorName,
            serviceTitle: ord.serviceTitle,
          },
        });
      }
    }

    if (slotDay && slotTime) {
      const taken = withDbRetry((db) =>
        db
          .prepare(
            "SELECT id FROM bookings WHERE mentor_slug = ? AND slot_day = ? AND slot_time = ? AND status = 'CONFIRMED'"
          )
          .get(mentorSlug, slotDay, slotTime)
      );
      if (taken) {
        return NextResponse.json(
          { error: `Slot ${slotDay} at ${slotTime} is already booked. Pick another slot.` },
          { status: 409 }
        );
      }
    }

    let baseRupees = mentor.trialPriceRupees || 99;
    let serviceTitle = "1:1 Trial Mentorship Session (30 min)";

    if (serviceId) {
      const svc = mentor.services?.find((s) => s.id === serviceId);
      if (svc) {
        baseRupees = Math.round((svc.sellingPrice ?? svc.price) / 100);
        serviceTitle = svc.title;
      }
    }

    const promo = applyCouponToAmount(baseRupees, couponCode);
    const amountRupees = promo.finalRupees;
    const discountRupees = promo.discountRupees;
    const appliedCoupon = promo.valid ? promo.code : "";
    const split = calculateCommissionSplit(amountRupees);

    let orderId =
      gateway === "paytm"
        ? `PYTM_ORD_${Date.now()}_${crypto.randomBytes(3).toString("hex").toUpperCase()}`
        : `order_${crypto.randomBytes(7).toString("hex")}`;
    let txnToken = crypto.randomBytes(16).toString("hex");
    let checkoutMode: "live-razorpay" | "live-paytm" | "sandbox" = "sandbox";

    // Connect Live/Test External Gateways if credentials are configured
    if (gateway === "razorpay" && gwCfg.mode === "razorpay" && gwCfg.razorpayKeyId && gwCfg.razorpayKeySecret) {
      const liveOrd = await createLiveRazorpayOrder({
        amountPaise: amountRupees * 100,
        receipt: `tfm_${mentorSlug}_${Date.now()}`,
        notes: { mentorSlug, serviceTitle, userEmail },
        keyId: gwCfg.razorpayKeyId,
        keySecret: gwCfg.razorpayKeySecret,
      });
      orderId = liveOrd.id;
      checkoutMode = "live-razorpay";
    } else if (gateway === "paytm" && gwCfg.mode === "paytm" && gwCfg.paytmMid && gwCfg.paytmMerchantKey) {
      const origin = req.headers.get("origin") || "http://localhost:3001";
      const livePaytm = await createLivePaytmOrder({
        mid: gwCfg.paytmMid,
        merchantKey: gwCfg.paytmMerchantKey,
        env: gwCfg.paytmEnv,
        orderId,
        amountRupees,
        customerId: userEmail || "guest",
        callbackUrl: `${origin}/api/payments/webhook`,
      });
      txnToken = livePaytm.txnToken;
      checkoutMode = "live-paytm";
    }

    const createdAt = new Date().toISOString();
    const webhookEvents = [{ event: `${gateway}.${checkoutMode}.order.created`, receivedAt: createdAt }];

    const order: PaymentOrder = {
      orderId,
      idempotencyKey,
      txnToken,
      gateway,
      amountPaise: amountRupees * 100,
      amountRupees,
      discountRupees,
      platformFeeRupees: split.platformFeeRupees,
      gatewayFeeRupees: split.gatewayFeeRupees,
      mentorEarningRupees: split.mentorEarningRupees,
      couponCode: appliedCoupon,
      currency: "INR",
      mentorSlug,
      mentorName: mentor.user.name,
      serviceTitle,
      userEmail,
      status: "CREATED",
      webhookEvents,
      createdAt,
    };

    withDbRetry((db) => {
      db.prepare(
        `INSERT INTO orders (
          order_id, idempotency_key, txn_token, gateway, amount_paise, amount_rupees,
          discount_rupees, platform_fee_rupees, gateway_fee_rupees, mentor_earning_rupees,
          coupon_code, currency, mentor_slug, mentor_name, service_title,
          user_email, status, webhook_events, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        order.orderId,
        order.idempotencyKey || null,
        order.txnToken,
        order.gateway,
        order.amountPaise,
        order.amountRupees,
        order.discountRupees,
        order.platformFeeRupees,
        order.gatewayFeeRupees,
        order.mentorEarningRupees,
        order.couponCode,
        order.currency,
        order.mentorSlug,
        order.mentorName,
        order.serviceTitle,
        order.userEmail,
        order.status,
        JSON.stringify(order.webhookEvents),
        order.createdAt
      );
    });

    return NextResponse.json({
      ok: true,
      order: {
        orderId: order.orderId,
        txnToken: order.txnToken,
        gateway: order.gateway,
        checkoutMode,
        paytmEnv: gwCfg.paytmEnv,
        keyId:
          gateway === "paytm"
            ? gwCfg.paytmMid || "TFM_TEST_MID_2026"
            : gwCfg.razorpayKeyId || "rzp_test_tfm91A7xK2m",
        amountPaise: order.amountPaise,
        amountRupees: order.amountRupees,
        discountRupees: order.discountRupees,
        couponCode: order.couponCode,
        currency: order.currency,
        mentorName: order.mentorName,
        serviceTitle: order.serviceTitle,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not create order";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
