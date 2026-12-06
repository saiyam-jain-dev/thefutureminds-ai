import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";
import {
  getDynamicMentorBySlug,
  PaymentMethod,
  rowToBooking,
  rowToOrder,
  splitHeadline,
  verifyGatewaySignature,
} from "@/lib/store";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const email = url.searchParams.get("email")?.trim().toLowerCase();
  const mentorSlug = url.searchParams.get("mentorSlug")?.trim();

  const rows = withDbRetry((db) => {
    if (mentorSlug) {
      return db
        .prepare("SELECT * FROM bookings WHERE mentor_slug = ? ORDER BY created_at DESC LIMIT 100")
        .all(mentorSlug);
    }
    if (email) {
      return db
        .prepare("SELECT * FROM bookings WHERE LOWER(user_email) = ? ORDER BY created_at DESC LIMIT 50")
        .all(email);
    }
    return db.prepare("SELECT * FROM bookings ORDER BY created_at DESC LIMIT 50").all();
  });
  return NextResponse.json({ bookings: rows.map(rowToBooking) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      mentorSlug,
      userName,
      userEmail,
      slotDay,
      slotTime,
      goal,
      orderId,
      paymentId,
      signature,
      method,
      paymentDetail,
    } = body;

    if (!mentorSlug || !userName || !userEmail || !slotDay || !slotTime || !orderId || !paymentId || !signature) {
      return NextResponse.json(
        { error: "Booking details and signed payment payload are required" },
        { status: 400 }
      );
    }

    const mentor = getDynamicMentorBySlug(String(mentorSlug));
    if (!mentor) {
      return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
    }

    const orderRow = withDbRetry((db) =>
      db.prepare("SELECT * FROM orders WHERE order_id = ?").get(String(orderId))
    );
    if (!orderRow) {
      return NextResponse.json({ error: "Unknown payment orderId" }, { status: 404 });
    }
    const order = rowToOrder(orderRow);

    const isValid = verifyGatewaySignature(String(orderId), String(paymentId), String(signature));
    if (!isValid || order.status !== "PAID") {
      return NextResponse.json(
        { error: "Invalid HMAC signature or unpaid order" },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const { role, company } = splitHeadline(mentor.headline);
    const roadmap = [
      `Session Focus: ${goal || order.serviceTitle}`,
      `Profile & Resume Benchmarking against ${company || "top product"} ${role} bar`,
      `3-Point Technical Action Plan & Mock Loop Follow-Up`,
    ];

    const bookingId = `tfm_bk_${Date.now().toString(36)}_${crypto.randomBytes(2).toString("hex")}`;
    const meetLink = `https://meet.google.com/tfm-${crypto.randomBytes(2).toString("hex")}-${crypto.randomBytes(2).toString("hex")}`;
    const finalMethod = (method || order.method || "UPI") as PaymentMethod;
    const finalDetail = String(paymentDetail || order.paymentDetail || "Verified Payment");
    const nextEvents = [
      ...order.webhookEvents,
      { event: "merchant.booking.verified", receivedAt: now },
    ];

    try {
      const savedBooking = withDbRetry((db) => {
        db.exec("BEGIN IMMEDIATE");
        try {
          const existingByOrder = db
            .prepare("SELECT * FROM bookings WHERE order_id = ?")
            .get(order.orderId);
          if (existingByOrder) {
            db.exec("COMMIT");
            return rowToBooking(existingByOrder);
          }

          db.prepare(
            "UPDATE orders SET signature_verified = 1, webhook_events = ? WHERE order_id = ?"
          ).run(JSON.stringify(nextEvents), order.orderId);

          db.prepare(
            `INSERT INTO bookings (
              id, mentor_slug, mentor_name, service_title, user_name, user_email,
              slot_day, slot_time, goal, amount, discount_rupees,
              platform_fee_rupees, mentor_earning_rupees, coupon_code,
              gateway, method, payment_detail, order_id, payment_id, signature,
              signature_verified, status, meet_link, roadmap_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'CONFIRMED', ?, ?, ?)`
          ).run(
            bookingId,
            String(mentorSlug),
            mentor.user.name,
            order.serviceTitle,
            String(userName).trim(),
            String(userEmail).trim().toLowerCase(),
            String(slotDay),
            String(slotTime),
            String(goal || order.serviceTitle),
            order.amountRupees,
            order.discountRupees,
            order.platformFeeRupees,
            order.mentorEarningRupees,
            order.couponCode,
            order.gateway,
            finalMethod,
            finalDetail,
            order.orderId,
            String(paymentId),
            String(signature),
            meetLink,
            JSON.stringify(roadmap),
            now
          );

          const row = db.prepare("SELECT * FROM bookings WHERE id = ?").get(bookingId);
          db.exec("COMMIT");
          return rowToBooking(row!);
        } catch (err) {
          db.exec("ROLLBACK");
          throw err;
        }
      });

      getMentorEngine().queryCache.delete("site:stats");
      return NextResponse.json({ ok: true, booking: savedBooking });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("UNIQUE") || msg.includes("constraint")) {
        return NextResponse.json(
          { error: `Slot ${slotDay} at ${slotTime} was just booked by another user.` },
          { status: 409 }
        );
      }
      throw err;
    }
  } catch {
    return NextResponse.json({ error: "Booking verification failed" }, { status: 400 });
  }
}
