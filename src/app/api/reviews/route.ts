import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";

export async function GET(req: NextRequest) {
  const mentorSlug = new URL(req.url).searchParams.get("slug");
  const rows = withDbRetry((db) =>
    mentorSlug
      ? db
          .prepare(
            "SELECT id, mentor_slug as mentorSlug, reviewer_name as reviewerName, rating, comment, verified, created_at as createdAt FROM reviews WHERE mentor_slug = ? ORDER BY created_at DESC"
          )
          .all(mentorSlug)
      : db
          .prepare(
            "SELECT id, mentor_slug as mentorSlug, reviewer_name as reviewerName, rating, comment, verified, created_at as createdAt FROM reviews ORDER BY created_at DESC LIMIT 30"
          )
          .all()
  );

  return NextResponse.json({ reviews: rows });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mentorSlug = String(body.mentorSlug || "").trim();
    const reviewerName = String(body.reviewerName || "").trim();
    const reviewerEmail = String(body.reviewerEmail || "learner@thefutureminds.ai").trim().toLowerCase();
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));
    const comment = String(body.comment || "").trim();

    if (!mentorSlug || !reviewerName || comment.length < 5) {
      return NextResponse.json(
        { error: "Mentor, name, and review comment (min 5 chars) are required" },
        { status: 400 }
      );
    }

    const id = `rev_${crypto.randomBytes(6).toString("hex")}`;
    const createdAt = new Date().toISOString();

    withDbRetry((db) => {
      db.prepare(
        `INSERT INTO reviews (id, mentor_slug, reviewer_name, reviewer_email, rating, comment, verified, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?)`
      ).run(id, mentorSlug, reviewerName, reviewerEmail, rating, comment, createdAt);
    });

    getMentorEngine().queryCache.clear();
    return NextResponse.json({
      ok: true,
      review: { id, mentorSlug, reviewerName, rating, comment, verified: true, createdAt },
    });
  } catch {
    return NextResponse.json({ error: "Could not submit review" }, { status: 400 });
  }
}
