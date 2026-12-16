import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import initialBlog from "@/data/blog.json";
import initialCompanies from "@/data/companies.json";
import initialMentors from "@/data/mentors.json";
import { SUCCESS_STORIES } from "@/data/site";

const globalForDb = globalThis as unknown as {
  __tfmSqliteDb?: DatabaseSync;
};

function ensureColumn(
  db: DatabaseSync,
  table: string,
  colName: string,
  colDef: string,
): void {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as {
    name: string;
  }[];
  if (!cols.some((c) => String(c.name) === colName)) {
    try {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${colName} ${colDef}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes("duplicate column")) throw err;
    }
  }
}

function seedInitialCatalog(db: DatabaseSync): void {
  const now = new Date().toISOString();

  // Platform defaults
  const setSetting = db.prepare(
    "INSERT OR IGNORE INTO platform_settings (key, value, updated_at) VALUES (?, ?, ?)",
  );
  setSetting.run("commission_percent", "20", now);
  setSetting.run("gateway_fee_percent", "2", now);
  setSetting.run(
    "payment_mode",
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
      ? "razorpay"
      : "sandbox",
    now,
  );
  setSetting.run("razorpay_key_id", process.env.RAZORPAY_KEY_ID || "", now);
  setSetting.run(
    "razorpay_key_secret",
    process.env.RAZORPAY_KEY_SECRET || "",
    now,
  );
  setSetting.run("paytm_mid", process.env.PAYTM_MID || "", now);
  setSetting.run(
    "paytm_merchant_key",
    process.env.PAYTM_MERCHANT_KEY || "",
    now,
  );
  setSetting.run("paytm_env", "staging", now);
  setSetting.run("catalog_version", "1", now);

  // Seed mentors & services ONCE if empty
  const mentorCountRow = db
    .prepare("SELECT COUNT(*) as c FROM mentors")
    .get() as { c: number };
  if (Number(mentorCountRow?.c || 0) === 0) {
    const insMentor = db.prepare(`
      INSERT OR IGNORE INTO mentors (
        id, slug, name, user_email, headline, bio, tags_json, tools_json, years_exp,
        base_price_paise, trial_price_rupees, location, languages_json, work_history_json,
        for_whom_json, linkedin, next_available_json, image, is_featured, is_verified,
        sessions_per_month, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)
    `);
    const insService = db.prepare(`
      INSERT OR IGNORE INTO mentor_services (
        id, mentor_slug, title, price_paise, selling_price_paise, duration, sessions_per_month, type, active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    type SeedMentor = {
      id: string;
      slug: string;
      headline: string;
      bio: string;
      tags: string;
      tools: string;
      yearsExp: string;
      basePrice: number;
      location: string;
      languages: string;
      workHistory: string;
      forWhom: string;
      linkedin: string;
      nextAvailable: string;
      image: string | null;
      isFeatured: boolean;
      isVerified: boolean;
      sessionsPerMonth: number | null;
      createdAt: string;
      user: { name: string; image: string | null };
      services: {
        id: string;
        title: string;
        price: number;
        sellingPrice: number | null;
        duration: number | null;
        sessionsPerMonth: number | null;
        type: string;
      }[];
    };

    db.exec("BEGIN IMMEDIATE");
    try {
      for (const m of initialMentors as SeedMentor[]) {
        const defaultSchedule = JSON.stringify({
          mon: ["6:00 PM", "8:00 PM"],
          tue: ["6:00 PM", "8:00 PM"],
          wed: ["6:00 PM", "8:00 PM"],
          thu: ["6:00 PM", "8:00 PM"],
          fri: ["6:00 PM", "8:00 PM"],
          sat: ["11:00 AM", "6:00 PM", "8:00 PM"],
          sun: ["11:00 AM", "8:00 PM"],
        });
        insMentor.run(
          m.id,
          m.slug,
          m.user?.name || "Mentor",
          m.slug === "sachinrathee"
            ? "sachin@thefutureminds.ai"
            : `${m.slug}@thefutureminds.ai`,
          m.headline || "Tech Mentor",
          m.bio || "",
          m.tags || "[]",
          m.tools || "[]",
          m.yearsExp || "3-5",
          Number(m.basePrice || 99900),
          99,
          m.location || "Remote",
          m.languages || '["English"]',
          m.workHistory || "[]",
          m.forWhom || '["Working Professionals","Freshers"]',
          m.linkedin || "",
          m.nextAvailable || defaultSchedule,
          m.image || m.user?.image || "",
          m.isFeatured ? 1 : 0,
          m.isVerified ? 1 : 0,
          m.sessionsPerMonth ?? 4,
          m.createdAt || now,
        );

        for (const s of m.services || []) {
          insService.run(
            s.id,
            m.slug,
            s.title,
            Number(s.price),
            s.sellingPrice !== null && s.sellingPrice !== undefined
              ? Number(s.sellingPrice)
              : Number(s.price),
            s.duration ?? 30,
            s.sessionsPerMonth ?? null,
            s.type || "CALL",
            now,
          );
        }
      }
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  // Seed jobs table ONCE if empty
  const jobCountRow = db.prepare("SELECT COUNT(*) as c FROM jobs").get() as {
    c: number;
  };
  if (Number(jobCountRow?.c || 0) === 0) {
    const insJob = db.prepare(`
      INSERT OR IGNORE INTO jobs (
        id, name, careers_url, focus, type, tracks_json, has_internship, internship_url, internship_eligibility, active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    db.exec("BEGIN IMMEDIATE");
    try {
      for (const c of initialCompanies.portals as Array<{
        name: string;
        careersUrl: string;
        focus: string;
        type: string;
        tracks: string[];
        internship?: { url: string; tracks: string[]; eligibility: string };
      }>) {
        const id = `job_${c.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
        insJob.run(
          id,
          c.name,
          c.careersUrl,
          c.focus,
          c.type,
          JSON.stringify(c.tracks || []),
          c.internship ? 1 : 0,
          c.internship?.url || "",
          c.internship?.eligibility || "",
          now,
        );
      }
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  // Seed blog posts ONCE if empty
  const blogCountRow = db
    .prepare("SELECT COUNT(*) as c FROM blog_posts")
    .get() as { c: number };
  if (Number(blogCountRow?.c || 0) === 0) {
    const insBlog = db.prepare(`
      INSERT OR IGNORE INTO blog_posts (
        slug, headline, category, summary, content_markdown, image, author_name, read_minutes, published_at, active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    db.exec("BEGIN IMMEDIATE");
    try {
      for (const post of initialBlog as Array<{
        headline: string;
        url: string;
        datePublished: string;
        image: string;
      }>) {
        const slug =
          post.url.split("/blog/").pop() ||
          `article-${Math.random().toString(36).slice(2, 7)}`;
        const lower = post.headline.toLowerCase();
        const category =
          lower.includes("ai") || lower.includes("ml")
            ? "AI & ML"
            : lower.includes("resume")
              ? "Resume"
              : lower.includes("salary")
                ? "Salary"
                : lower.includes("data")
                  ? "Data"
                  : "Interview";
        const content = [
          `Breaking into competitive product engineering, analytics, or AI teams starts with high-signal preparation rather than generic tutorial checklists.`,
          `Key Framework for ${post.headline}:\n- Quantify architecture impact with latency, throughput, accuracy, or cost metrics.\n- Structure behavioral & system design trade-offs cleanly using concrete constraints.\n- Benchmark your readiness in a 30-minute diagnostic mock before final interview loops.`,
          `Inside TheFutureMinds.ai, mentors run structured 1:1 reviews on real pull requests, portfolios, and mock interviews so you fix blind spots rapidly.`,
        ].join("\n\n");

        insBlog.run(
          slug,
          post.headline,
          category,
          `Practical career guide on ${post.headline.toLowerCase()} curated by TheFutureMinds.ai mentors.`,
          content,
          post.image,
          "TheFutureMinds.ai Editorial",
          5,
          post.datePublished || now,
        );
      }
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
  }

  // Seed active workshop if empty
  const wsRow = db.prepare("SELECT COUNT(*) as c FROM workshops").get() as {
    c: number;
  };
  if (Number(wsRow?.c || 0) === 0) {
    db.prepare(
      `
      INSERT OR IGNORE INTO workshops (
        slug, title, subtitle, mentor_slug, mentor_name, mentor_role, schedule_label, duration_label, price_rupees, max_seats, active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 120, 1, ?)
    `,
    ).run(
      "ai-transition-2026",
      "How to Transition into AI in 2026",
      "Learn which AI role fits you, the exact skills hiring teams test, and a practical step-by-step portfolio roadmap straight from GenAI leads.",
      "rajatyadav",
      "Rajat Yadav",
      "Gen AI Lead Scientist @ MakeMyTrip (redBus)",
      "Upcoming Sunday at 8:00 PM IST",
      "90 Minutes Live Â· Zoom",
      now,
    );
  }

  // Seed success stories if empty
  const stRow = db
    .prepare("SELECT COUNT(*) as c FROM success_stories")
    .get() as { c: number };
  if (Number(stRow?.c || 0) === 0) {
    const insStory = db.prepare(`
      INSERT OR IGNORE INTO success_stories (
        id, initials, name, subtitle, badge, badge_color, quote, rating, active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 5, 1, ?)
    `);
    SUCCESS_STORIES.forEach((s, i) => {
      insStory.run(
        `story_${i + 1}`,
        s.initials,
        s.name,
        s.subtitle,
        s.badge,
        s.badgeColor,
        s.quote,
        now,
      );
    });
  }
}

function initDatabase(): DatabaseSync {
  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, "thefutureminds.db");
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA busy_timeout = 8000;");

  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      db.exec(`
        PRAGMA busy_timeout = 8000;
        PRAGMA journal_mode = WAL;
        PRAGMA synchronous = NORMAL;
        PRAGMA temp_store = MEMORY;
        PRAGMA cache_size = -12000;

        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'mentee',
          goal TEXT DEFAULT '',
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sessions (
          token TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS mentors (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          user_email TEXT DEFAULT '',
          headline TEXT NOT NULL,
          bio TEXT NOT NULL,
          tags_json TEXT NOT NULL DEFAULT '[]',
          tools_json TEXT NOT NULL DEFAULT '[]',
          years_exp TEXT NOT NULL DEFAULT '3-5',
          base_price_paise INTEGER NOT NULL DEFAULT 99900,
          trial_price_rupees INTEGER NOT NULL DEFAULT 99,
          location TEXT NOT NULL DEFAULT 'Remote',
          languages_json TEXT NOT NULL DEFAULT '["English"]',
          work_history_json TEXT NOT NULL DEFAULT '[]',
          for_whom_json TEXT NOT NULL DEFAULT '["Working Professionals","Freshers"]',
          linkedin TEXT DEFAULT '',
          next_available_json TEXT NOT NULL DEFAULT '{}',
          image TEXT DEFAULT '',
          is_featured INTEGER NOT NULL DEFAULT 0,
          is_verified INTEGER NOT NULL DEFAULT 1,
          sessions_per_month INTEGER DEFAULT 4,
          status TEXT NOT NULL DEFAULT 'ACTIVE',
          rating_override REAL,
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_mentors_status ON mentors(status);

        CREATE TABLE IF NOT EXISTS mentor_services (
          id TEXT PRIMARY KEY,
          mentor_slug TEXT NOT NULL,
          title TEXT NOT NULL,
          price_paise INTEGER NOT NULL,
          selling_price_paise INTEGER,
          duration INTEGER,
          sessions_per_month INTEGER,
          type TEXT NOT NULL DEFAULT 'CALL',
          active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_services_slug ON mentor_services(mentor_slug);

        CREATE TABLE IF NOT EXISTS jobs (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL UNIQUE,
          careers_url TEXT NOT NULL,
          focus TEXT NOT NULL,
          type TEXT NOT NULL,
          tracks_json TEXT NOT NULL DEFAULT '[]',
          has_internship INTEGER NOT NULL DEFAULT 0,
          internship_url TEXT DEFAULT '',
          internship_eligibility TEXT DEFAULT '',
          active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS blog_posts (
          slug TEXT PRIMARY KEY,
          headline TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'Career Growth',
          summary TEXT NOT NULL DEFAULT '',
          content_markdown TEXT NOT NULL DEFAULT '',
          image TEXT NOT NULL DEFAULT '',
          author_name TEXT NOT NULL DEFAULT 'TheFutureMinds.ai Editorial',
          read_minutes INTEGER NOT NULL DEFAULT 5,
          published_at TEXT NOT NULL,
          active INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS workshops (
          slug TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          subtitle TEXT NOT NULL,
          mentor_slug TEXT NOT NULL,
          mentor_name TEXT NOT NULL,
          mentor_role TEXT NOT NULL,
          schedule_label TEXT NOT NULL,
          duration_label TEXT NOT NULL,
          price_rupees INTEGER NOT NULL DEFAULT 0,
          max_seats INTEGER NOT NULL DEFAULT 120,
          active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS success_stories (
          id TEXT PRIMARY KEY,
          initials TEXT NOT NULL,
          name TEXT NOT NULL,
          subtitle TEXT NOT NULL,
          badge TEXT NOT NULL,
          badge_color TEXT NOT NULL,
          quote TEXT NOT NULL,
          rating INTEGER NOT NULL DEFAULT 5,
          active INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS platform_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS payouts (
          id TEXT PRIMARY KEY,
          mentor_slug TEXT NOT NULL,
          mentor_name TEXT NOT NULL,
          mentor_email TEXT NOT NULL,
          amount_rupees INTEGER NOT NULL,
          upi_or_bank TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'REQUESTED',
          reference_id TEXT DEFAULT '',
          requested_at TEXT NOT NULL,
          processed_at TEXT
        );

        CREATE TABLE IF NOT EXISTS orders (
          order_id TEXT PRIMARY KEY,
          idempotency_key TEXT UNIQUE,
          txn_token TEXT NOT NULL,
          gateway TEXT NOT NULL,
          amount_paise INTEGER NOT NULL,
          amount_rupees INTEGER NOT NULL,
          discount_rupees INTEGER NOT NULL DEFAULT 0,
          coupon_code TEXT DEFAULT '',
          currency TEXT NOT NULL DEFAULT 'INR',
          mentor_slug TEXT NOT NULL,
          mentor_name TEXT NOT NULL,
          service_title TEXT NOT NULL,
          user_email TEXT DEFAULT '',
          status TEXT NOT NULL,
          method TEXT,
          payment_detail TEXT,
          payment_id TEXT,
          signature TEXT,
          signature_verified INTEGER NOT NULL DEFAULT 0,
          webhook_events TEXT NOT NULL DEFAULT '[]',
          created_at TEXT NOT NULL,
          paid_at TEXT,
          refunded_at TEXT
        );

        CREATE TABLE IF NOT EXISTS bookings (
          id TEXT PRIMARY KEY,
          mentor_slug TEXT NOT NULL,
          mentor_name TEXT NOT NULL,
          service_title TEXT NOT NULL,
          user_name TEXT NOT NULL,
          user_email TEXT NOT NULL,
          slot_day TEXT NOT NULL,
          slot_time TEXT NOT NULL,
          goal TEXT NOT NULL,
          amount INTEGER NOT NULL,
          discount_rupees INTEGER NOT NULL DEFAULT 0,
          coupon_code TEXT DEFAULT '',
          gateway TEXT NOT NULL,
          method TEXT NOT NULL,
          payment_detail TEXT NOT NULL,
          order_id TEXT UNIQUE NOT NULL,
          payment_id TEXT NOT NULL,
          signature TEXT NOT NULL,
          signature_verified INTEGER NOT NULL DEFAULT 1,
          status TEXT NOT NULL DEFAULT 'CONFIRMED',
          meet_link TEXT NOT NULL,
          roadmap_json TEXT NOT NULL DEFAULT '[]',
          created_at TEXT NOT NULL,
          updated_at TEXT
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_slot
          ON bookings(mentor_slug, slot_day, slot_time)
          WHERE status = 'CONFIRMED';

        CREATE INDEX IF NOT EXISTS idx_bookings_email ON bookings(user_email);
        CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(user_email);

        CREATE TABLE IF NOT EXISTS reviews (
          id TEXT PRIMARY KEY,
          mentor_slug TEXT NOT NULL,
          reviewer_name TEXT NOT NULL,
          reviewer_email TEXT NOT NULL,
          rating INTEGER NOT NULL,
          comment TEXT NOT NULL,
          verified INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_reviews_mentor ON reviews(mentor_slug);

        CREATE TABLE IF NOT EXISTS workshop_enrollments (
          id TEXT PRIMARY KEY,
          workshop_slug TEXT NOT NULL DEFAULT 'ai-transition-2026',
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT NOT NULL DEFAULT '',
          role TEXT NOT NULL,
          room_code TEXT NOT NULL,
          created_at TEXT NOT NULL,
          UNIQUE(workshop_slug, email)
        );

        CREATE TABLE IF NOT EXISTS support_tickets (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          topic TEXT NOT NULL,
          message TEXT NOT NULL,
          mentor_slug TEXT,
          status TEXT NOT NULL DEFAULT 'OPEN',
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS mentor_applications (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          company TEXT NOT NULL,
          role_title TEXT NOT NULL,
          years_exp TEXT NOT NULL DEFAULT '3-5',
          specialties TEXT NOT NULL DEFAULT '',
          linkedin TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'UNDER_REVIEW',
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS saved_jobs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_email TEXT NOT NULL,
          company_name TEXT NOT NULL,
          created_at TEXT NOT NULL,
          UNIQUE(user_email, company_name)
        );

        CREATE TABLE IF NOT EXISTS blog_comments (
          id TEXT PRIMARY KEY,
          post_slug TEXT NOT NULL,
          author_name TEXT NOT NULL,
          body TEXT NOT NULL,
          created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_blog_comments_slug ON blog_comments(post_slug);

        CREATE TABLE IF NOT EXISTS coupons (
          code TEXT PRIMARY KEY,
          discount_type TEXT NOT NULL,
          discount_value INTEGER NOT NULL,
          min_amount INTEGER NOT NULL DEFAULT 0,
          max_discount INTEGER NOT NULL DEFAULT 500,
          description TEXT NOT NULL,
          active INTEGER NOT NULL DEFAULT 1
        );
      `);

      // Non-destructive column upgrades on existing orders & bookings
      ensureColumn(db, "users", "phone", "TEXT");
      ensureColumn(
        db,
        "orders",
        "platform_fee_rupees",
        "INTEGER NOT NULL DEFAULT 0",
      );
      ensureColumn(
        db,
        "orders",
        "gateway_fee_rupees",
        "INTEGER NOT NULL DEFAULT 0",
      );
      ensureColumn(
        db,
        "orders",
        "mentor_earning_rupees",
        "INTEGER NOT NULL DEFAULT 0",
      );
      ensureColumn(
        db,
        "bookings",
        "platform_fee_rupees",
        "INTEGER NOT NULL DEFAULT 0",
      );
      ensureColumn(
        db,
        "bookings",
        "mentor_earning_rupees",
        "INTEGER NOT NULL DEFAULT 0",
      );

      const seedCoupon = db.prepare(`
        INSERT OR IGNORE INTO coupons (code, discount_type, discount_value, min_amount, max_discount, description, active)
        VALUES (?, ?, ?, ?, ?, ?, 1)
      `);
      seedCoupon.run(
        "TFMFIRST",
        "FLAT",
        20,
        99,
        20,
        "â‚¹20 off on any â‚¹99 trial or 1:1 session",
      );
      seedCoupon.run(
        "TFM50",
        "FLAT",
        50,
        199,
        50,
        "Flat â‚¹50 off on sessions â‚¹199+",
      );
      seedCoupon.run(
        "FUTURE20",
        "PERCENT",
        20,
        299,
        400,
        "20% off up to â‚¹400 on mentorship plans",
      );
      seedCoupon.run(
        "VIP100",
        "FLAT",
        100,
        999,
        100,
        "â‚¹100 instant off on monthly plans",
      );

      const existingReviews = db
        .prepare("SELECT COUNT(*) as cnt FROM reviews")
        .get() as { cnt: number };
      if (Number(existingReviews?.cnt || 0) === 0) {
        const seedReview = db.prepare(`
          INSERT OR IGNORE INTO reviews (id, mentor_slug, reviewer_name, reviewer_email, rating, comment, verified, created_at)
          VALUES (?, ?, ?, ?, ?, ?, 1, ?)
        `);
        const now = new Date().toISOString();
        seedReview.run(
          "rev_seed_1",
          "sachinrathee",
          "Aarav Sharma",
          "aarav@thefutureminds.ai",
          5,
          "Sachin broke down my Kubernetes CI/CD architecture in 30 minutes and spotted exact portfolio gaps that helped me clear two cloud SRE interviews.",
          now,
        );
        seedReview.run(
          "rev_seed_2",
          "sachinrathee",
          "Neha Verma",
          "neha@thefutureminds.ai",
          5,
          "Actionable Terraform and observability roadmap. Worth far more than the â‚¹99 trial.",
          now,
        );
        seedReview.run(
          "rev_seed_3",
          "rajatyadav",
          "Rohan Kulkarni",
          "rohan@thefutureminds.ai",
          5,
          "Detailed GenAI RAG evaluation tips and clear honesty on how to transition from backend to LLM systems.",
          now,
        );
      }

      seedInitialCatalog(db);
      break;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if ((!msg.includes("BUSY") && !msg.includes("locked")) || attempt === 5) {
        throw err;
      }
      Atomics.wait(
        new Int32Array(new SharedArrayBuffer(4)),
        0,
        0,
        60 * (attempt + 1),
      );
    }
  }

  return db;
}

export function getDb(): DatabaseSync {
  if (!globalForDb.__tfmSqliteDb) {
    globalForDb.__tfmSqliteDb = initDatabase();
  }
  return globalForDb.__tfmSqliteDb;
}

export function withDbRetry<T>(fn: (db: DatabaseSync) => T, retries = 5): T {
  const db = getDb();
  let lastErr: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return fn(db);
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes("BUSY") && !msg.includes("locked")) {
        throw err;
      }
      Atomics.wait(
        new Int32Array(new SharedArrayBuffer(4)),
        0,
        0,
        15 * (i + 1),
      );
    }
  }
  throw lastErr;
}

export function bumpCatalogVersion(): number {
  return withDbRetry((db) => {
    const row = db
      .prepare(
        "SELECT value FROM platform_settings WHERE key = 'catalog_version'",
      )
      .get() as { value: string } | undefined;
    const next = Number(row?.value || 1) + 1;
    db.prepare(
      "INSERT OR REPLACE INTO platform_settings (key, value, updated_at) VALUES ('catalog_version', ?, ?)",
    ).run(String(next), new Date().toISOString());
    return next;
  });
}
