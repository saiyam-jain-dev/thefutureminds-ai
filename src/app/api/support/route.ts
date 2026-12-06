import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";

export async function GET() {
  const tickets = withDbRetry((db) =>
    db
      .prepare(
        "SELECT id, name, email, topic, message, mentor_slug as mentorSlug, status, created_at as createdAt FROM support_tickets ORDER BY created_at DESC LIMIT 50"
      )
      .all()
  );
  return NextResponse.json({ tickets });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const topic = String(body.topic || "General Inquiry").trim();
    const message = String(body.message || "").trim();
    const mentorSlug = body.mentorSlug ? String(body.mentorSlug) : null;

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Name, email, and message are required" }, { status: 400 });
    }

    const ticket = {
      id: `tfm_sup_${Date.now().toString(36).toUpperCase()}`,
      name,
      email,
      topic,
      message,
      mentorSlug,
      status: "OPEN",
      createdAt: new Date().toISOString(),
    };

    withDbRetry((db) => {
      db.prepare(
        `INSERT INTO support_tickets (id, name, email, topic, message, mentor_slug, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(ticket.id, ticket.name, ticket.email, ticket.topic, ticket.message, ticket.mentorSlug, ticket.status, ticket.createdAt);
    });

    return NextResponse.json({ ok: true, ticket });
  } catch {
    return NextResponse.json({ error: "Failed to submit ticket" }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const id = String(body.id || "");
    const status = body.status === "RESOLVED" ? "RESOLVED" : "OPEN";
    if (!id) {
      return NextResponse.json({ error: "Ticket ID required" }, { status: 400 });
    }
    withDbRetry((db) => {
      db.prepare("UPDATE support_tickets SET status = ? WHERE id = ?").run(status, id);
    });
    return NextResponse.json({ ok: true, id, status });
  } catch {
    return NextResponse.json({ error: "Failed to update ticket" }, { status: 400 });
  }
}
