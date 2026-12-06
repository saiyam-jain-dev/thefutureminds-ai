import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getDynamicMentorBySlug, parseMentorSchedule } from "@/lib/store";

export async function GET(req: NextRequest) {
  const slug = new URL(req.url).searchParams.get("slug") || "";
  if (!slug) {
    return NextResponse.json({ error: "slug parameter is required" }, { status: 400 });
  }

  const mentor = getDynamicMentorBySlug(slug);
  const schedule = parseMentorSchedule(mentor?.nextAvailable);

  const takenSlots = withDbRetry((db) =>
    db
      .prepare(
        "SELECT slot_day as slotDay, slot_time as slotTime FROM bookings WHERE mentor_slug = ? AND status = 'CONFIRMED'"
      )
      .all(slug)
      .map((s) => ({ slotDay: String(s.slotDay), slotTime: String(s.slotTime) }))
  );

  return NextResponse.json({ slug, schedule, takenSlots });
}
