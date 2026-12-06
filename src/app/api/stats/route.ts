import { NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";

export async function GET() {
  const start = performance.now();
  const engine = getMentorEngine();
  engine.syncWithDatabase();

  const cached = engine.queryCache.get("site:stats");
  if (cached) {
    engine.recordLatency(performance.now() - start);
    return NextResponse.json(cached, {
      headers: { "X-Cache": "HIT", "Cache-Control": "public, max-age=10" },
    });
  }

  const dbStats = withDbRetry((db) => {
    const mentors = Number(
      (db.prepare("SELECT COUNT(*) as c FROM mentors WHERE status = 'ACTIVE'").get() as { c: number })?.c || 0
    );
    const bookingCount = Number(
      (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status IN ('CONFIRMED','COMPLETED')").get() as { c: number })?.c || 0
    );
    const jobs = Number(
      (db.prepare("SELECT COUNT(*) as c FROM jobs WHERE active = 1").get() as { c: number })?.c || 0
    );
    return { mentors, bookingCount, jobs };
  });

  const payload = {
    mentorCount: dbStats.mentors,
    sessionCount: 500 + dbStats.bookingCount,
    liveBookings: dbStats.bookingCount,
    jobCount: dbStats.jobs,
  };
  engine.queryCache.set("site:stats", payload, 5000);
  engine.recordLatency(performance.now() - start);

  return NextResponse.json(payload, {
    headers: { "X-Cache": "MISS", "Cache-Control": "public, max-age=10" },
  });
}
