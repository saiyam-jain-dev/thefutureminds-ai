import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { bumpCatalogVersion, withDbRetry } from "@/lib/db";
import { getJobsEngine, getMentorEngine } from "@/lib/engine";

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || "");
    const now = new Date().toISOString();

    if (action === "approve_mentor") {
      const appId = String(body.applicationId || "");
      const trialPrice = Math.max(49, Number(body.trialPriceRupees || 99));
      const servicePrice = Math.max(299, Number(body.monthlyPriceRupees || 1999));

      const result = withDbRetry((db) => {
        const app = db
          .prepare("SELECT * FROM mentor_applications WHERE id = ?")
          .get(appId) as Record<string, unknown> | undefined;
        if (!app) return null;

        const baseSlug = slugify(String(app.name));
        const existingSlug = db.prepare("SELECT slug FROM mentors WHERE slug = ?").get(baseSlug);
        const finalSlug = existingSlug ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}` : baseSlug;
        const mentorId = `mtr_${crypto.randomBytes(6).toString("hex")}`;
        const toolsArr = String(app.specialties || "System Design, AI/ML")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

        const defaultSchedule = JSON.stringify({
          mon: ["6:00 PM", "8:00 PM"],
          tue: ["6:00 PM", "8:00 PM"],
          wed: ["6:00 PM", "8:00 PM"],
          thu: ["6:00 PM", "8:00 PM"],
          fri: ["6:00 PM", "8:00 PM"],
          sat: ["11:00 AM", "6:00 PM", "8:00 PM"],
          sun: ["11:00 AM", "8:00 PM"],
        });

        db.prepare("UPDATE mentor_applications SET status = 'APPROVED' WHERE id = ?").run(appId);
        db.prepare(
          `INSERT INTO mentors (
            id, slug, name, user_email, headline, bio, tags_json, tools_json, years_exp,
            base_price_paise, trial_price_rupees, location, languages_json, work_history_json,
            for_whom_json, linkedin, next_available_json, image, is_featured, is_verified,
            sessions_per_month, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Remote / Global', '["English","Hindi"]', '[]', '["Working Professionals","Freshers"]', ?, ?, '', 1, 1, 4, 'ACTIVE', ?)`
        ).run(
          mentorId,
          finalSlug,
          String(app.name),
          String(app.email),
          String(app.role_title || app.company),
          `Industry practitioner at ${app.company} mentoring candidates in ${toolsArr.join(", ")}.`,
          JSON.stringify(toolsArr.slice(0, 3)),
          JSON.stringify(toolsArr),
          String(app.years_exp || "5-8"),
          servicePrice * 100,
          trialPrice,
          String(app.linkedin),
          defaultSchedule,
          now
        );

        db.prepare(
          `INSERT INTO mentor_services (id, mentor_slug, title, price_paise, selling_price_paise, duration, sessions_per_month, type, active, created_at)
           VALUES (?, ?, '1:1 Career Roadmap & Mock Call', ?, ?, 45, null, 'CALL', 1, ?)`
        ).run(`svc_${crypto.randomBytes(5).toString("hex")}`, finalSlug, servicePrice * 100, servicePrice * 100, now);

        db.prepare("UPDATE users SET role = 'mentor' WHERE LOWER(email) = LOWER(?)").run(String(app.email));

        return { mentorId, slug: finalSlug };
      });

      if (!result) return NextResponse.json({ error: "Application not found" }, { status: 404 });
      bumpCatalogVersion();
      getMentorEngine().syncWithDatabase();
      return NextResponse.json({ ok: true, ...result });
    }

    if (action === "reject_mentor") {
      const appId = String(body.applicationId || "");
      withDbRetry((db) => {
        db.prepare("UPDATE mentor_applications SET status = 'REJECTED' WHERE id = ?").run(appId);
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "add_job") {
      const name = String(body.name || "").trim();
      const careersUrl = String(body.careersUrl || "").trim();
      const focus = String(body.focus || "Generative AI / LLMs").trim();
      const type = String(body.type || "AI Company").trim();
      const track = String(body.track || "AI Engineering").trim();
      if (!name || !careersUrl) {
        return NextResponse.json({ error: "Company name and careers URL required" }, { status: 400 });
      }
      const id = `job_${slugify(name)}_${crypto.randomBytes(2).toString("hex")}`;
      withDbRetry((db) => {
        db.prepare(
          `INSERT OR REPLACE INTO jobs (id, name, careers_url, focus, type, tracks_json, has_internship, internship_url, internship_eligibility, active, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
        ).run(
          id,
          name,
          careersUrl,
          focus,
          type,
          JSON.stringify([track]),
          body.hasInternship ? 1 : 0,
          careersUrl,
          body.hasInternship ? "Open to 2026 graduates & interns" : "",
          now
        );
      });
      bumpCatalogVersion();
      getJobsEngine().syncWithDatabase();
      return NextResponse.json({ ok: true, id });
    }

    if (action === "publish_blog") {
      const headline = String(body.headline || "").trim();
      const category = String(body.category || "AI & ML").trim();
      const contentMarkdown = String(body.content || "").trim();
      const summary = String(body.summary || headline).trim();
      const image = String(
        body.image || "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900&auto=format&fit=crop"
      ).trim();

      if (!headline || contentMarkdown.length < 15) {
        return NextResponse.json({ error: "Headline and content (15+ chars) required" }, { status: 400 });
      }

      const slug = `${slugify(headline).slice(0, 60)}-${crypto.randomBytes(2).toString("hex")}`;
      withDbRetry((db) => {
        db.prepare(
          `INSERT INTO blog_posts (slug, headline, category, summary, content_markdown, image, author_name, read_minutes, published_at, active)
           VALUES (?, ?, ?, ?, ?, ?, 'TheFutureMinds.ai Founders', 6, ?, 1)`
        ).run(slug, headline, category, summary, contentMarkdown, image, now);
      });
      return NextResponse.json({ ok: true, slug });
    }

    if (action === "create_workshop") {
      const title = String(body.title || "").trim();
      const mentorSlug = String(body.mentorSlug || "sachinrathee").trim();
      const scheduleLabel = String(body.scheduleLabel || "Next Saturday at 7:00 PM IST").trim();
      const maxSeats = Math.max(10, Number(body.maxSeats || 100));
      if (!title) return NextResponse.json({ error: "Workshop title required" }, { status: 400 });

      const mentorRow = withDbRetry((db) =>
        db.prepare("SELECT name, headline FROM mentors WHERE slug = ?").get(mentorSlug)
      ) as { name: string; headline: string } | undefined;

      const slug = slugify(title);
      withDbRetry((db) => {
        db.prepare(
          `INSERT OR REPLACE INTO workshops (slug, title, subtitle, mentor_slug, mentor_name, mentor_role, schedule_label, duration_label, price_rupees, max_seats, active, created_at)
           VALUES (?, ?, 'Hands-on live architecture session with Q&A and downloadable playbook.', ?, ?, ?, ?, '90 Minutes Live · Zoom', 0, ?, 1, ?)`
        ).run(
          slug,
          title,
          mentorSlug,
          String(mentorRow?.name || "TheFutureMinds Mentor"),
          String(mentorRow?.headline || "Principal Engineer"),
          scheduleLabel,
          maxSeats,
          now
        );
      });
      return NextResponse.json({ ok: true, slug });
    }

    if (action === "create_coupon") {
      const code = String(body.code || "").trim().toUpperCase();
      const discountType = body.discountType === "PERCENT" ? "PERCENT" : "FLAT";
      const discountValue = Math.max(1, Number(body.discountValue || 25));
      const minAmount = Math.max(1, Number(body.minAmount || 99));
      const description = String(body.description || `${discountValue} discount on mentorship`).trim();
      if (!code) return NextResponse.json({ error: "Coupon code required" }, { status: 400 });

      withDbRetry((db) => {
        db.prepare(
          "INSERT OR REPLACE INTO coupons (code, discount_type, discount_value, min_amount, max_discount, description, active) VALUES (?, ?, ?, ?, 500, ?, 1)"
        ).run(code, discountType, discountValue, minAmount, description);
      });
      return NextResponse.json({ ok: true, code });
    }

    if (action === "toggle_coupon") {
      const code = String(body.code || "").trim().toUpperCase();
      withDbRetry((db) => {
        db.prepare("UPDATE coupons SET active = CASE WHEN active = 1 THEN 0 ELSE 1 END WHERE code = ?").run(code);
      });
      return NextResponse.json({ ok: true });
    }

    if (action === "process_payout") {
      const payoutId = String(body.payoutId || "");
      const refId = `UTR_${Date.now().toString(36).toUpperCase()}`;
      withDbRetry((db) => {
        db.prepare(
          "UPDATE payouts SET status = 'PAID', reference_id = ?, processed_at = ? WHERE id = ?"
        ).run(refId, now, payoutId);
      });
      return NextResponse.json({ ok: true, referenceId: refId });
    }

    return NextResponse.json({ error: "Unknown admin action" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Admin operation failed" }, { status: 400 });
  }
}
