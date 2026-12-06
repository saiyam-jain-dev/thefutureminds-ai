import os from "node:os";
import { NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getJobsEngine, getMentorEngine } from "@/lib/engine";

export async function GET() {
  const start = performance.now();
  const dbMetrics = withDbRetry((db) => {
    const bookings = Number(
      (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status != 'CANCELLED'").get() as { c: number })?.c || 0
    );
    const orders = Number(
      (db.prepare("SELECT COUNT(*) as c FROM orders").get() as { c: number })?.c || 0
    );
    const users = Number(
      (db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number })?.c || 0
    );
    const reviews = Number(
      (db.prepare("SELECT COUNT(*) as c FROM reviews").get() as { c: number })?.c || 0
    );
    const enrollments = Number(
      (db.prepare("SELECT COUNT(*) as c FROM workshop_enrollments").get() as { c: number })?.c || 0
    );
    return { bookings, orders, users, reviews, enrollments };
  });

  const engine = getMentorEngine();
  const jobsEngine = getJobsEngine();
  const elapsed = performance.now() - start;
  engine.recordLatency(elapsed);

  return NextResponse.json({
    ok: true,
    service: "thefutureminds.ai",
    pid: process.pid,
    uptimeSec: Math.round(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
    cpuCount: os.cpus().length,
    db: "sqlite-wal",
    dbMetrics,
    mentorCount: engine.docs.length,
    jobPortalCount: jobsEngine.portals.length,
    cache: engine.queryCache.stats(),
    latency: engine.getLatencyStats(),
  });
}
