import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";

export async function GET() {
  const applications = withDbRetry((db) =>
    db
      .prepare(
        "SELECT id, name, email, company, role_title as roleTitle, years_exp as yearsExp, specialties, linkedin, status, created_at as createdAt FROM mentor_applications ORDER BY created_at DESC"
      )
      .all()
  );
  return NextResponse.json({ applications });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const company = String(body.company || "").trim();
    const roleTitle = String(body.roleTitle || company).trim();
    const yearsExp = String(body.yearsExp || "3-5").trim();
    const specialties = String(body.specialties || "").trim();
    const linkedin = String(body.linkedin || "").trim();

    if (!name || !email || !company || !linkedin) {
      return NextResponse.json(
        { error: "Name, email, role/company, and LinkedIn URL are required" },
        { status: 400 }
      );
    }

    const app = {
      id: `tfm_mapp_${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      name,
      email,
      company,
      roleTitle,
      yearsExp,
      specialties,
      linkedin,
      status: "UNDER_REVIEW",
      createdAt: new Date().toISOString(),
    };

    withDbRetry((db) => {
      db.prepare(
        `INSERT INTO mentor_applications (id, name, email, company, role_title, years_exp, specialties, linkedin, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(app.id, app.name, app.email, app.company, app.roleTitle, app.yearsExp, app.specialties, app.linkedin, app.status, app.createdAt);
    });

    return NextResponse.json({ ok: true, application: app });
  } catch {
    return NextResponse.json({ error: "Application submission failed" }, { status: 400 });
  }
}
