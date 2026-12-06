import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const comments = withDbRetry((db) =>
    db
      .prepare(
        "SELECT id, post_slug as postSlug, author_name as authorName, body, created_at as createdAt FROM blog_comments WHERE post_slug = ? ORDER BY created_at DESC"
      )
      .all(slug)
  );
  return NextResponse.json({ comments });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const payload = await req.json();
    const authorName = String(payload.authorName || "").trim();
    const body = String(payload.body || "").trim();

    if (!authorName || body.length < 3) {
      return NextResponse.json(
        { error: "Name and a comment of at least 3 characters are required" },
        { status: 400 }
      );
    }

    const comment = {
      id: `cmt_${crypto.randomBytes(6).toString("hex")}`,
      postSlug: slug,
      authorName,
      body,
      createdAt: new Date().toISOString(),
    };

    withDbRetry((db) => {
      db.prepare(
        "INSERT INTO blog_comments (id, post_slug, author_name, body, created_at) VALUES (?, ?, ?, ?, ?)"
      ).run(comment.id, slug, authorName, body, comment.createdAt);
    });

    return NextResponse.json({ ok: true, comment });
  } catch {
    return NextResponse.json({ error: "Invalid comment payload" }, { status: 400 });
  }
}
