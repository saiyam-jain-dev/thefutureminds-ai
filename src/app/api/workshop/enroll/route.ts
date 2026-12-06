import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getDynamicWorkshops } from "@/lib/store";

export async function GET(req: NextRequest) {
  const slug = new URL(req.url).searchParams.get("slug") || undefined;
  const workshops = getDynamicWorkshops();
  const activeWs = (slug ? workshops.find((w) => w.slug === slug) : workshops[0]) || {
    slug: "ai-transition-2026",
    title: "How to Transition into AI in 2026",
    subtitle: "Structured AI career transition roadmap workshop",
    mentorSlug: "rajatyadav",
    mentorName: "Rajat Yadav",
    mentorRole: "Gen AI Lead Scientist",
    scheduleLabel: "Upcoming Sunday at 8:00 PM IST",
    durationLabel: "90 Minutes Live",
    priceRupees: 0,
    maxSeats: 120,
  };

  const rows = withDbRetry((db) =>
    db
      .prepare(
        "SELECT id, workshop_slug as workshopSlug, name, email, phone, role, room_code as roomCode, created_at as createdAt FROM workshop_enrollments WHERE workshop_slug = ? ORDER BY created_at DESC"
      )
      .all(activeWs.slug)
  );
  return NextResponse.json({
    workshop: activeWs,
    workshops,
    enrollments: rows,
    seatsRemaining: Math.max(0, activeWs.maxSeats - rows.length),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const role = String(body.role || "Working Professional").trim();
    const workshops = getDynamicWorkshops();
    const workshopSlug = String(body.workshopSlug || workshops[0]?.slug || "ai-transition-2026");
    const targetWs = workshops.find((w) => w.slug === workshopSlug);
    const maxSeats = targetWs?.maxSeats || 120;

    if (!name || !email) {
      return NextResponse.json({ error: "Name and email are required" }, { status: 400 });
    }

    const existing = withDbRetry((db) =>
      db
        .prepare("SELECT * FROM workshop_enrollments WHERE workshop_slug = ? AND LOWER(email) = ?")
        .get(workshopSlug, email)
    );
    if (existing) {
      return NextResponse.json(
        { error: "This email is already registered for the workshop." },
        { status: 409 }
      );
    }

    const entry = {
      id: `tfm_ws_${Date.now().toString(36)}`,
      workshopSlug,
      name,
      email,
      phone,
      role,
      roomCode: `TFM-ZOOM-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
      createdAt: new Date().toISOString(),
    };

    const seatsRemaining = withDbRetry((db) => {
      db.prepare(
        `INSERT INTO workshop_enrollments (id, workshop_slug, name, email, phone, role, room_code, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(entry.id, entry.workshopSlug, entry.name, entry.email, entry.phone, entry.role, entry.roomCode, entry.createdAt);
      const cnt = Number(
        (
          db
            .prepare("SELECT COUNT(*) as c FROM workshop_enrollments WHERE workshop_slug = ?")
            .get(workshopSlug) as { c: number }
        )?.c || 1
      );
      return Math.max(0, maxSeats - cnt);
    });

    return NextResponse.json({ ok: true, enrollment: entry, seatsRemaining });
  } catch {
    return NextResponse.json({ error: "Could not register for workshop" }, { status: 400 });
  }
}
