import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";
import { rowToBooking, rowToOrder } from "@/lib/store";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const body = await req.json();
    const slotDay = String(body.slotDay || "").trim();
    const slotTime = String(body.slotTime || "").trim();

    if (!slotDay || !slotTime) {
      return NextResponse.json({ error: "New slotDay and slotTime are required" }, { status: 400 });
    }

    try {
      const updated = withDbRetry((db) => {
        db.exec("BEGIN IMMEDIATE");
        try {
          const existing = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id);
          if (!existing) {
            db.exec("ROLLBACK");
            return null;
          }
          const bk = rowToBooking(existing);
          if (bk.status === "CANCELLED" || bk.status === "REFUNDED") {
            db.exec("ROLLBACK");
            throw new Error("CANCELLED_BOOKING");
          }
          db.prepare(
            "UPDATE bookings SET slot_day = ?, slot_time = ?, updated_at = ? WHERE id = ?"
          ).run(slotDay, slotTime, new Date().toISOString(), id);
          const next = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id);
          db.exec("COMMIT");
          return next ? rowToBooking(next) : null;
        } catch (err) {
          db.exec("ROLLBACK");
          throw err;
        }
      });

      if (!updated) {
        return NextResponse.json({ error: "Booking not found" }, { status: 404 });
      }
      return NextResponse.json({ ok: true, booking: updated });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === "CANCELLED_BOOKING") {
        return NextResponse.json({ error: "Cannot reschedule a cancelled booking" }, { status: 400 });
      }
      if (msg.includes("UNIQUE") || msg.includes("constraint")) {
        return NextResponse.json(
          { error: `Slot ${slotDay} at ${slotTime} is already taken.` },
          { status: 409 }
        );
      }
      throw err;
    }
  } catch {
    return NextResponse.json({ error: "Failed to reschedule booking" }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const now = new Date().toISOString();

  const cancelled = withDbRetry((db) => {
    db.exec("BEGIN IMMEDIATE");
    try {
      const existing = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id);
      if (!existing) {
        db.exec("ROLLBACK");
        return null;
      }
      const bk = rowToBooking(existing);
      db.prepare("UPDATE bookings SET status = 'REFUNDED', updated_at = ? WHERE id = ?").run(now, id);

      const ordRow = db.prepare("SELECT * FROM orders WHERE order_id = ?").get(bk.orderId);
      if (ordRow) {
        const ord = rowToOrder(ordRow);
        const events = [
          ...ord.webhookEvents,
          { event: `${ord.gateway}.refund.processed`, receivedAt: now },
        ];
        db.prepare(
          "UPDATE orders SET status = 'REFUNDED', refunded_at = ?, webhook_events = ? WHERE order_id = ?"
        ).run(now, JSON.stringify(events), ord.orderId);
      }

      const next = db.prepare("SELECT * FROM bookings WHERE id = ?").get(id);
      db.exec("COMMIT");
      return next ? rowToBooking(next) : null;
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  });

  if (!cancelled) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  getMentorEngine().queryCache.delete("site:stats");
  return NextResponse.json({ ok: true, booking: cancelled, refundStatus: "PROCESSED" });
}
