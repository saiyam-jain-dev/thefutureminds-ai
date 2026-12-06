import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { bumpCatalogVersion, withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";
import { getDynamicMentorBySlug, getDynamicMentors, parseMentorSchedule, rowToBooking } from "@/lib/store";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const slugParam = url.searchParams.get("slug")?.trim();
  const emailParam = url.searchParams.get("email")?.trim().toLowerCase();

  let mentor = slugParam ? getDynamicMentorBySlug(slugParam) : null;
  if (!mentor && emailParam) {
    const matchedRow = withDbRetry((db) =>
      db.prepare("SELECT slug FROM mentors WHERE LOWER(user_email) = ?").get(emailParam)
    ) as { slug: string } | undefined;
    if (matchedRow) mentor = getDynamicMentorBySlug(String(matchedRow.slug));
  }
  if (!mentor) {
    const first = getDynamicMentors()[0];
    if (first) mentor = getDynamicMentorBySlug(first.slug);
  }
  if (!mentor) {
    return NextResponse.json({ error: "Mentor profile not found" }, { status: 404 });
  }

  const slug = mentor.slug;
  const portalData = withDbRetry((db) => {
    const bookingRows = db
      .prepare("SELECT * FROM bookings WHERE mentor_slug = ? ORDER BY created_at DESC LIMIT 50")
      .all(slug);
    const bookings = bookingRows.map(rowToBooking);

    const earnRow = db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN status IN ('CONFIRMED','COMPLETED') THEN mentor_earning_rupees ELSE 0 END), 0) as totalEarned,
           COALESCE(SUM(CASE WHEN status IN ('CONFIRMED','COMPLETED') THEN amount ELSE 0 END), 0) as grossSales
         FROM bookings WHERE mentor_slug = ?`
      )
      .get(slug) as { totalEarned: number; grossSales: number } | undefined;

    const payoutRows = db
      .prepare(
        "SELECT id, amount_rupees as amountRupees, upi_or_bank as upiOrBank, status, reference_id as referenceId, requested_at as requestedAt FROM payouts WHERE mentor_slug = ? ORDER BY requested_at DESC"
      )
      .all(slug)
      .map((r) => ({ ...r }));

    const withdrawn = payoutRows
      .filter((p) => (p as { status: string }).status !== "REJECTED")
      .reduce((acc, p) => acc + Number((p as { amountRupees: number }).amountRupees || 0), 0);

    const tickets = db
      .prepare("SELECT id, name, email, topic, message, status, created_at as createdAt FROM support_tickets WHERE mentor_slug = ? ORDER BY created_at DESC LIMIT 20")
      .all(slug)
      .map((r) => ({ ...r }));

    const reviews = db
      .prepare("SELECT id, reviewer_name as reviewerName, rating, comment, created_at as createdAt FROM reviews WHERE mentor_slug = ? ORDER BY created_at DESC")
      .all(slug)
      .map((r) => ({ ...r }));

    const totalEarned = Number(earnRow?.totalEarned || 0);
    return {
      bookings,
      tickets,
      reviews,
      payouts: payoutRows,
      wallet: {
        grossSalesRupees: Number(earnRow?.grossSales || 0),
        totalEarnedRupees: totalEarned,
        withdrawnOrPendingRupees: withdrawn,
        availableBalanceRupees: Math.max(0, totalEarned - withdrawn),
      },
    };
  });

  const mentorChoices = getDynamicMentors().slice(0, 30).map((m) => ({
    slug: m.slug,
    name: m.user.name,
    headline: m.headline,
  }));

  return NextResponse.json({
    ok: true,
    mentor,
    schedule: parseMentorSchedule(mentor.nextAvailable),
    mentorChoices,
    ...portalData,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || "");
    const mentorSlug = String(body.mentorSlug || "");
    const now = new Date().toISOString();

    if (!mentorSlug) {
      return NextResponse.json({ error: "mentorSlug is required" }, { status: 400 });
    }

    if (action === "update_profile") {
      const headline = String(body.headline || "").trim();
      const bio = String(body.bio || "").trim();
      const trialPrice = Math.max(49, Number(body.trialPriceRupees || 99));
      const toolsArr = String(body.toolsCsv || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      withDbRetry((db) => {
        db.prepare(
          "UPDATE mentors SET headline = ?, bio = ?, trial_price_rupees = ?, tools_json = ? WHERE slug = ?"
        ).run(headline, bio, trialPrice, JSON.stringify(toolsArr), mentorSlug);
      });
      bumpCatalogVersion();
      getMentorEngine().syncWithDatabase();
      return NextResponse.json({ ok: true });
    }

    if (action === "update_schedule") {
      const schedule = body.schedule as Record<string, string[]>;
      withDbRetry((db) => {
        db.prepare("UPDATE mentors SET next_available_json = ? WHERE slug = ?").run(
          JSON.stringify(schedule || {}),
          mentorSlug
        );
      });
      bumpCatalogVersion();
      return NextResponse.json({ ok: true });
    }

    if (action === "add_service") {
      const title = String(body.title || "").trim();
      const priceRupees = Math.max(99, Number(body.priceRupees || 499));
      const duration = Math.max(15, Number(body.duration || 45));
      if (!title) return NextResponse.json({ error: "Service title required" }, { status: 400 });
      const id = `svc_${crypto.randomBytes(6).toString("hex")}`;
      withDbRetry((db) => {
        db.prepare(
          `INSERT INTO mentor_services (id, mentor_slug, title, price_paise, selling_price_paise, duration, sessions_per_month, type, active, created_at)
           VALUES (?, ?, ?, ?, ?, ?, null, 'CALL', 1, ?)`
        ).run(id, mentorSlug, title, priceRupees * 100, priceRupees * 100, duration, now);
      });
      bumpCatalogVersion();
      return NextResponse.json({ ok: true, id });
    }

    if (action === "complete_session") {
      const bookingId = String(body.bookingId || "");
      withDbRetry((db) => {
        db.prepare(
          "UPDATE bookings SET status = 'COMPLETED', updated_at = ? WHERE id = ? AND mentor_slug = ?"
        ).run(now, bookingId, mentorSlug);
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "request_payout") {
      const mentor = getDynamicMentorBySlug(mentorSlug);
      if (!mentor) return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
      const amountRupees = Math.max(1, Math.round(Number(body.amountRupees || 0)));
      const upiOrBank = String(body.upiOrBank || "").trim();
      if (!upiOrBank) return NextResponse.json({ error: "UPI VPA or Bank account required" }, { status: 400 });

      const result = withDbRetry((db) => {
        const earnRow = db
          .prepare(
            "SELECT COALESCE(SUM(CASE WHEN status IN ('CONFIRMED','COMPLETED') THEN mentor_earning_rupees ELSE 0 END), 0) as totalEarned FROM bookings WHERE mentor_slug = ?"
          )
          .get(mentorSlug) as { totalEarned: number };
        const usedRow = db
          .prepare(
            "SELECT COALESCE(SUM(CASE WHEN status != 'REJECTED' THEN amount_rupees ELSE 0 END), 0) as used FROM payouts WHERE mentor_slug = ?"
          )
          .get(mentorSlug) as { used: number };
        const avail = Number(earnRow?.totalEarned || 0) - Number(usedRow?.used || 0);
        if (amountRupees > avail) {
          return { error: `Requested ₹${amountRupees} exceeds available balance ₹${avail}` };
        }
        const id = `pay_out_${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
        db.prepare(
          `INSERT INTO payouts (id, mentor_slug, mentor_name, mentor_email, amount_rupees, upi_or_bank, status, requested_at)
           VALUES (?, ?, ?, ?, ?, ?, 'REQUESTED', ?)`
        ).run(id, mentorSlug, mentor.user.name, mentor.userEmail || `${mentorSlug}@thefutureminds.ai`, amountRupees, upiOrBank, now);
        return { ok: true, payoutId: id };
      });

      if ("error" in result) return NextResponse.json(result, { status: 400 });
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Unknown mentor action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Mentor portal operation failed" }, { status: 400 });
  }
}
