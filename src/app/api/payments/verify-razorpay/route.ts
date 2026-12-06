import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getGatewayConfig, verifyRazorpaySignatureWithSecret } from "@/lib/payments";
import { rowToOrder, signGatewayPayment } from "@/lib/store";

/**
 * Verifies official Razorpay checkout.js callback (`razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`),
 * settles the SQLite order record, and issues internal merchant signature for slot confirmation.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const razorpayOrderId = String(body.razorpay_order_id || "");
    const razorpayPaymentId = String(body.razorpay_payment_id || "");
    const razorpaySignature = String(body.razorpay_signature || "");

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      return NextResponse.json({ error: "Missing Razorpay payment fields" }, { status: 400 });
    }

    const cfg = getGatewayConfig();
    if (!cfg.razorpayKeySecret) {
      return NextResponse.json({ error: "Razorpay secret not configured on server" }, { status: 500 });
    }

    const valid = verifyRazorpaySignatureWithSecret(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      cfg.razorpayKeySecret
    );
    if (!valid) {
      return NextResponse.json({ error: "Invalid Razorpay signature" }, { status: 400 });
    }

    const row = withDbRetry((db) =>
      db.prepare("SELECT * FROM orders WHERE order_id = ?").get(razorpayOrderId)
    );
    if (!row) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    const order = rowToOrder(row);
    const now = new Date().toISOString();
    const internalSig = signGatewayPayment(order.orderId, razorpayPaymentId);
    const events = [
      ...order.webhookEvents,
      { event: "razorpay.live.payment.captured", receivedAt: now },
    ];

    withDbRetry((db) => {
      db.prepare(
        `UPDATE orders
         SET status = 'PAID', method = 'CARD', payment_detail = 'Razorpay Checkout Verified',
             payment_id = ?, signature = ?, paid_at = ?, webhook_events = ?
         WHERE order_id = ?`
      ).run(razorpayPaymentId, internalSig, now, JSON.stringify(events), order.orderId);
    });

    return NextResponse.json({
      ok: true,
      orderId: order.orderId,
      paymentId: razorpayPaymentId,
      signature: internalSig,
      gateway: "razorpay",
      method: "CARD",
      paymentDetail: "Razorpay Live Checkout",
    });
  } catch {
    return NextResponse.json({ error: "Razorpay verification failed" }, { status: 400 });
  }
}
