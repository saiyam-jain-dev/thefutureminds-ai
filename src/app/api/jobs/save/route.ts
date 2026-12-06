import { NextRequest, NextResponse } from "next/server";
import { getRequestSessionUser } from "@/lib/auth";
import { withDbRetry } from "@/lib/db";

export async function GET(req: NextRequest) {
  const user = await getRequestSessionUser(req);
  const email = user?.email || new URL(req.url).searchParams.get("email") || "guest@thefutureminds.ai";
  const rows = withDbRetry((db) =>
    db
      .prepare("SELECT company_name FROM saved_jobs WHERE user_email = ? ORDER BY created_at DESC")
      .all(email.toLowerCase())
  ) as { company_name: string }[];

  return NextResponse.json({ saved: rows.map((r) => r.company_name) });
}

export async function POST(req: NextRequest) {
  const user = await getRequestSessionUser(req);
  try {
    const body = await req.json();
    const companyName = String(body.companyName || "").trim();
    const email = (user?.email || String(body.email || "guest@thefutureminds.ai")).trim().toLowerCase();

    if (!companyName) {
      return NextResponse.json({ error: "companyName is required" }, { status: 400 });
    }

    const result = withDbRetry((db) => {
      const exists = db
        .prepare("SELECT id FROM saved_jobs WHERE user_email = ? AND company_name = ?")
        .get(email, companyName);

      if (exists) {
        db.prepare("DELETE FROM saved_jobs WHERE user_email = ? AND company_name = ?").run(
          email,
          companyName
        );
      } else {
        db.prepare(
          "INSERT OR IGNORE INTO saved_jobs (user_email, company_name, created_at) VALUES (?, ?, ?)"
        ).run(email, companyName, new Date().toISOString());
      }

      const rows = db
        .prepare("SELECT company_name FROM saved_jobs WHERE user_email = ? ORDER BY created_at DESC")
        .all(email) as { company_name: string }[];
      return { saved: rows.map((r) => r.company_name), isSaved: !exists };
    });

    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
