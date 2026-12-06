import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { isValidLuhnCard, isValidUpiVpa } from "@/lib/engine";
import { PaymentMethod, rowToOrder, signGatewayPayment } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, outcome, method, paymentDetail, vpa, cardNumber } = body as {
      orderId?: string;
      outcome?: "success" | "failed";
      method?: PaymentMethod;
      paymentDetail?: string;
      vpa?: string;
      cardNumber?: string;
    };

    if (!orderId) {
      return NextResponse.json({ error: "orderId is required" }, { status: 400 });
    }

    const row = withDbRetry((db) =>
      db.prepare("SELECT * FROM orders WHERE order_id = ?").get(orderId)
    );
    if (!row) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    const order = rowToOrder(row);

    if (outcome !== "failed") {
      if (method === "UPI" && vpa && !isValidUpiVpa(vpa)) {
        return NextResponse.json(
          { ok: false, error: "Invalid UPI VPA format (expected handle@bank)." },
          { status: 400 }
        );
      }
      if (method === "CARD" && cardNumber && !isValidLuhnCard(cardNumber)) {
        return NextResponse.json(
          { ok: false, error: "Card number failed Luhn Mod-10 checksum verification." },
          { status: 400 }
        );
      }
    }

    const now = new Date().toISOString();

    if (outcome === "failed") {
      const nextEvents = [
        ...order.webhookEvents,
        { event: `${order.gateway}.payment.failed`, receivedAt: now },
      ];
      withDbRetry((db) => {
        db.prepare(
          "UPDATE orders SET status = 'FAILED', method = ?, payment_detail = ?, webhook_events = ? WHERE order_id = ?"
        ).run(
          method || "CARD",
          paymentDetail || "Declined by bank",
          JSON.stringify(nextEvents),
          order.orderId
        );
      });
      return NextResponse.json(
        {
          ok: false,
          status: "FAILED",
          error: "Transaction declined by issuer bank (simulated failure).",
        },
        { status: 402 }
      );
    }

    // Idempotent replay if order is already paid
    if (order.status === "PAID" && order.paymentId && order.signature) {
      return NextResponse.json({
        ok: true,
        orderId: order.orderId,
        paymentId: order.paymentId,
        signature: order.signature,
        gateway: order.gateway,
        method: order.method,
        paymentDetail: order.paymentDetail,
      });
    }

    const paymentId =
      order.gateway === "paytm"
        ? `TXN${Date.now()}${crypto.randomInt(1000, 9999)}`
        : `pay_${crypto.randomBytes(7).toString("hex")}`;

    const signature = signGatewayPayment(order.orderId, paymentId);
    const chosenMethod = method || "UPI";
    const chosenDetail = paymentDetail || "UPI Intent";
    const nextEvents = [
      ...order.webhookEvents,
      { event: `${order.gateway}.payment.captured`, receivedAt: now },
    ];

    withDbRetry((db) => {
      db.prepare(
        `UPDATE orders
         SET status = 'PAID', method = ?, payment_detail = ?, payment_id = ?, signature = ?, paid_at = ?, webhook_events = ?
         WHERE order_id = ?`
      ).run(
        chosenMethod,
        chosenDetail,
        paymentId,
        signature,
        now,
        JSON.stringify(nextEvents),
        order.orderId
      );
    });

    return NextResponse.json({
      ok: true,
      orderId: order.orderId,
      paymentId,
      signature,
      gateway: order.gateway,
      method: chosenMethod,
      paymentDetail: chosenDetail,
    });
  } catch {
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 400 });
  }
}
