import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";
import { getDynamicMentorBySlug, parseMentorSchedule } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const start = performance.now();
  const { slug } = await context.params;
  const profile = getDynamicMentorBySlug(slug);

  if (!profile) {
    return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
  }

  const engine = getMentorEngine();
  const similar = engine.getSimilarMentors(slug, 6);

  const dbData = withDbRetry((db) => {
    const reviews = db
      .prepare(
        "SELECT id, reviewer_name as reviewerName, rating, comment, verified, created_at as createdAt FROM reviews WHERE mentor_slug = ? ORDER BY created_at DESC LIMIT 25"
      )
      .all(slug);
    const takenSlots = db
      .prepare("SELECT slot_day as slotDay, slot_time as slotTime FROM bookings WHERE mentor_slug = ? AND status = 'CONFIRMED'")
      .all(slug);
    return { reviews, takenSlots };
  });

  engine.recordLatency(performance.now() - start);

  return NextResponse.json({
    profile,
    schedule: parseMentorSchedule(profile.nextAvailable),
    related: similar.map((s) => ({
      ...s.mentor,
      similarity: s.similarity,
      sharedSkills: s.sharedSkills,
    })),
    reviews: dbData.reviews,
    takenSlots: dbData.takenSlots,
  });
}
