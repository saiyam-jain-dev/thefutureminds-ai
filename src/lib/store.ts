import crypto from "node:crypto";
import { withDbRetry } from "./db";
import type { MentorProfile, MentorService } from "./types";

export type GatewayProvider = "razorpay" | "paytm";
export type PaymentMethod = "UPI" | "CARD" | "NETBANKING";

export interface PaymentOrder {
  orderId: string;
  idempotencyKey?: string;
  txnToken: string;
  gateway: GatewayProvider;
  amountPaise: number;
  amountRupees: number;
  discountRupees: number;
  platformFeeRupees: number;
  gatewayFeeRupees: number;
  mentorEarningRupees: number;
  couponCode: string;
  currency: "INR";
  mentorSlug: string;
  mentorName: string;
  serviceTitle: string;
  userEmail: string;
  status: "CREATED" | "PAID" | "FAILED" | "REFUNDED";
  method?: PaymentMethod;
  paymentDetail?: string;
  paymentId?: string;
  signature?: string;
  signatureVerified?: boolean;
  webhookEvents: { event: string; receivedAt: string }[];
  createdAt: string;
  paidAt?: string;
  refundedAt?: string;
}

export interface BookingRecord {
  id: string;
  mentorSlug: string;
  mentorName: string;
  serviceTitle: string;
  userName: string;
  userEmail: string;
  slotDay: string;
  slotTime: string;
  goal: string;
  amount: number;
  discountRupees: number;
  platformFeeRupees: number;
  mentorEarningRupees: number;
  couponCode: string;
  gateway: GatewayProvider;
  method: PaymentMethod;
  paymentDetail: string;
  orderId: string;
  paymentId: string;
  signature: string;
  signatureVerified: boolean;
  status: "CONFIRMED" | "COMPLETED" | "RESCHEDULED" | "CANCELLED" | "REFUNDED";
  meetLink: string;
  roadmap: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface DynamicJobItem {
  id: string;
  name: string;
  careersUrl: string;
  focus: string;
  type: string;
  tracks: string[];
  hasInternship: boolean;
  internshipUrl: string;
  internshipEligibility: string;
  internship?: {
    url: string;
    tracks: string[];
    eligibility: string;
  };
  createdAt: string;
}

export interface DynamicBlogPost {
  slug: string;
  headline: string;
  url: string;
  category: string;
  summary: string;
  contentMarkdown: string;
  image: string;
  authorName: string;
  readMinutes: number;
  datePublished: string;
}

export interface DynamicWorkshop {
  slug: string;
  title: string;
  subtitle: string;
  mentorSlug: string;
  mentorName: string;
  mentorRole: string;
  scheduleLabel: string;
  durationLabel: string;
  priceRupees: number;
  maxSeats: number;
}

export interface DynamicStory {
  id: string;
  initials: string;
  name: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  quote: string;
  rating: number;
}

const GATEWAY_SECRET = process.env.PAYMENT_GATEWAY_SECRET || "tfm_local_test_hmac_secret_2026";

export function signGatewayPayment(orderId: string, paymentId: string): string {
  return crypto
    .createHmac("sha256", GATEWAY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
}

export function verifyGatewaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const expected = signGatewayPayment(orderId, paymentId);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function getCatalogVersion(): number {
  return withDbRetry((db) => {
    const row = db
      .prepare("SELECT value FROM platform_settings WHERE key = 'catalog_version'")
      .get() as { value: string } | undefined;
    return Number(row?.value || 1);
  });
}

export function getRevenueSettings(): { commissionPercent: number; gatewayFeePercent: number } {
  return withDbRetry((db) => {
    const rows = db
      .prepare(
        "SELECT key, value FROM platform_settings WHERE key IN ('commission_percent', 'gateway_fee_percent')"
      )
      .all() as { key: string; value: string }[];
    const map = new Map(rows.map((r) => [String(r.key), Number(r.value)]));
    return {
      commissionPercent: map.get("commission_percent") ?? 20,
      gatewayFeePercent: map.get("gateway_fee_percent") ?? 2,
    };
  });
}

export function calculateCommissionSplit(amountRupees: number): {
  gatewayFeeRupees: number;
  platformFeeRupees: number;
  mentorEarningRupees: number;
} {
  const { commissionPercent, gatewayFeePercent } = getRevenueSettings();
  const gatewayFeeRupees = Math.max(1, Math.round((amountRupees * gatewayFeePercent) / 100));
  const platformFeeRupees = Math.max(1, Math.round((amountRupees * commissionPercent) / 100));
  const mentorEarningRupees = Math.max(0, amountRupees - gatewayFeeRupees - platformFeeRupees);
  return { gatewayFeeRupees, platformFeeRupees, mentorEarningRupees };
}

/**
 * Dynamic SQLite Query: All Active Mentors + Services (Zero static JSON runtime reliance)
 */
export function getDynamicMentors(includeInactive = false): MentorProfile[] {
  return withDbRetry((db) => {
    const rows = db
      .prepare(
        includeInactive
          ? "SELECT * FROM mentors ORDER BY is_featured DESC, created_at DESC"
          : "SELECT * FROM mentors WHERE status = 'ACTIVE' ORDER BY is_featured DESC, created_at DESC"
      )
      .all();

    const svcRows = db
      .prepare("SELECT * FROM mentor_services WHERE active = 1")
      .all();

    const svcMap = new Map<string, MentorService[]>();
    for (const r of svcRows) {
      const slug = String(r.mentor_slug);
      const list = svcMap.get(slug) || [];
      list.push({
        id: String(r.id),
        title: String(r.title),
        price: Number(r.price_paise),
        sellingPrice: r.selling_price_paise !== null ? Number(r.selling_price_paise) : null,
        duration: r.duration !== null ? Number(r.duration) : null,
        sessionsPerMonth: r.sessions_per_month !== null ? Number(r.sessions_per_month) : null,
        type: String(r.type || "CALL"),
      });
      svcMap.set(slug, list);
    }

    return rows.map((r) => {
      const slug = String(r.slug);
      const services = svcMap.get(slug) || [];
      return {
        id: String(r.id),
        slug,
        headline: String(r.headline),
        bio: String(r.bio),
        tags: String(r.tags_json || "[]"),
        tools: String(r.tools_json || "[]"),
        yearsExp: String(r.years_exp || "3-5"),
        basePrice: Number(r.base_price_paise || 99900),
        location: String(r.location || "Remote"),
        languages: String(r.languages_json || '["English"]'),
        workHistory: String(r.work_history_json || "[]"),
        forWhom: String(r.for_whom_json || '["Working Professionals","Freshers"]'),
        linkedin: String(r.linkedin || ""),
        nextAvailable: String(r.next_available_json || "{}"),
        image: r.image ? String(r.image) : null,
        isFeatured: Boolean(r.is_featured),
        isVerified: Boolean(r.is_verified),
        sessionsPerMonth: r.sessions_per_month !== null ? Number(r.sessions_per_month) : 4,
        createdAt: String(r.created_at),
        user: {
          name: String(r.name),
          image: r.image ? String(r.image) : null,
        },
        services,
        _count: { services: services.length },
      };
    });
  });
}

export function getDynamicMentorBySlug(slug: string): (MentorProfile & { trialPriceRupees: number; userEmail: string }) | null {
  return withDbRetry((db) => {
    const r = db.prepare("SELECT * FROM mentors WHERE slug = ?").get(slug);
    if (!r) return null;
    const svcRows = db
      .prepare("SELECT * FROM mentor_services WHERE mentor_slug = ? AND active = 1")
      .all(slug);
    const services: MentorService[] = svcRows.map((s) => ({
      id: String(s.id),
      title: String(s.title),
      price: Number(s.price_paise),
      sellingPrice: s.selling_price_paise !== null ? Number(s.selling_price_paise) : null,
      duration: s.duration !== null ? Number(s.duration) : null,
      sessionsPerMonth: s.sessions_per_month !== null ? Number(s.sessions_per_month) : null,
      type: String(s.type || "CALL"),
    }));

    return {
      id: String(r.id),
      slug: String(r.slug),
      headline: String(r.headline),
      bio: String(r.bio),
      tags: String(r.tags_json || "[]"),
      tools: String(r.tools_json || "[]"),
      yearsExp: String(r.years_exp || "3-5"),
      basePrice: Number(r.base_price_paise || 99900),
      trialPriceRupees: Number(r.trial_price_rupees || 99),
      userEmail: String(r.user_email || ""),
      location: String(r.location || "Remote"),
      languages: String(r.languages_json || '["English"]'),
      workHistory: String(r.work_history_json || "[]"),
      forWhom: String(r.for_whom_json || '["Working Professionals","Freshers"]'),
      linkedin: String(r.linkedin || ""),
      nextAvailable: String(r.next_available_json || "{}"),
      image: r.image ? String(r.image) : null,
      isFeatured: Boolean(r.is_featured),
      isVerified: Boolean(r.is_verified),
      sessionsPerMonth: r.sessions_per_month !== null ? Number(r.sessions_per_month) : 4,
      createdAt: String(r.created_at),
      user: {
        name: String(r.name),
        image: r.image ? String(r.image) : null,
      },
      services,
      _count: { services: services.length },
    };
  });
}

export function getDynamicJobs(): DynamicJobItem[] {
  return withDbRetry((db) => {
    const rows = db.prepare("SELECT * FROM jobs WHERE active = 1 ORDER BY name ASC").all();
    return rows.map((r) => {
      const tracks = parseJsonArray<string>(String(r.tracks_json || "[]"));
      const hasInternship = Boolean(r.has_internship);
      const internshipUrl = String(r.internship_url || r.careers_url);
      const internshipEligibility = String(r.internship_eligibility || "");
      return {
        id: String(r.id),
        name: String(r.name),
        careersUrl: String(r.careers_url),
        focus: String(r.focus),
        type: String(r.type),
        tracks,
        hasInternship,
        internshipUrl,
        internshipEligibility,
        internship: hasInternship
          ? { url: internshipUrl, tracks, eligibility: internshipEligibility }
          : undefined,
        createdAt: String(r.created_at),
      };
    });
  });
}

export function getDynamicBlogPosts(): DynamicBlogPost[] {
  return withDbRetry((db) => {
    const rows = db
      .prepare("SELECT * FROM blog_posts WHERE active = 1 ORDER BY published_at DESC")
      .all();
    return rows.map((r) => ({
      slug: String(r.slug),
      headline: String(r.headline),
      url: `https://thefutureminds.ai/blog/${String(r.slug)}`,
      category: String(r.category || "Career Growth"),
      summary: String(r.summary || ""),
      contentMarkdown: String(r.content_markdown || ""),
      image: String(r.image || ""),
      authorName: String(r.author_name || "TheFutureMinds.ai Editorial"),
      readMinutes: Number(r.read_minutes || 5),
      datePublished: String(r.published_at),
    }));
  });
}

export function getDynamicWorkshops(): DynamicWorkshop[] {
  return withDbRetry((db) => {
    const rows = db
      .prepare("SELECT * FROM workshops WHERE active = 1 ORDER BY created_at DESC")
      .all();
    return rows.map((r) => ({
      slug: String(r.slug),
      title: String(r.title),
      subtitle: String(r.subtitle),
      mentorSlug: String(r.mentor_slug),
      mentorName: String(r.mentor_name),
      mentorRole: String(r.mentor_role),
      scheduleLabel: String(r.schedule_label),
      durationLabel: String(r.duration_label),
      priceRupees: Number(r.price_rupees || 0),
      maxSeats: Number(r.max_seats || 120),
    }));
  });
}

export function getDynamicSuccessStories(): DynamicStory[] {
  return withDbRetry((db) => {
    const rows = db
      .prepare("SELECT * FROM success_stories WHERE active = 1 ORDER BY created_at DESC")
      .all();
    return rows.map((r) => ({
      id: String(r.id),
      initials: String(r.initials),
      name: String(r.name),
      subtitle: String(r.subtitle),
      badge: String(r.badge),
      badgeColor: String(r.badge_color),
      quote: String(r.quote),
      rating: Number(r.rating || 5),
    }));
  });
}

export function parseMentorSchedule(raw: string | undefined | null): Record<string, string[]> {
  const fallback: Record<string, string[]> = {
    Mon: ["6:00 PM", "8:00 PM"],
    Tue: ["6:00 PM", "8:00 PM"],
    Wed: ["6:00 PM", "8:00 PM"],
    Thu: ["6:00 PM", "8:00 PM"],
    Fri: ["6:00 PM", "8:00 PM"],
    Sat: ["11:00 AM", "6:00 PM", "8:00 PM"],
    Sun: ["11:00 AM", "8:00 PM"],
  };
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as Record<string, string[]>;
    const normalized: Record<string, string[]> = {};
    const dayMap: Record<string, string> = {
      mon: "Mon",
      tue: "Tue",
      wed: "Wed",
      thu: "Thu",
      fri: "Fri",
      sat: "Sat",
      sun: "Sun",
    };
    let hasAnySlot = false;
    for (const [k, v] of Object.entries(parsed)) {
      const cleanDay = dayMap[k.slice(0, 3).toLowerCase()];
      if (cleanDay && Array.isArray(v)) {
        normalized[cleanDay] = v.map(String);
        if (v.length > 0) hasAnySlot = true;
      }
    }
    return hasAnySlot ? normalized : fallback;
  } catch {
    return fallback;
  }
}

export function parseJsonArray<T = string>(raw: string | undefined | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function splitHeadline(headline: string): { role: string; company: string } {
  const idx = headline.lastIndexOf(" @ ");
  if (idx > 0) {
    return {
      role: headline.slice(0, idx).trim(),
      company: headline.slice(idx + 3).trim(),
    };
  }
  return { role: headline.trim() || "Mentor", company: "" };
}

export function applyCouponToAmount(
  baseRupees: number,
  rawCode?: string
): { valid: boolean; code: string; discountRupees: number; finalRupees: number; message: string } {
  const code = (rawCode || "").trim().toUpperCase();
  if (!code) {
    return { valid: false, code: "", discountRupees: 0, finalRupees: baseRupees, message: "" };
  }

  return withDbRetry((db) => {
    const row = db
      .prepare("SELECT * FROM coupons WHERE code = ? AND active = 1")
      .get(code) as
      | {
          code: string;
          discount_type: string;
          discount_value: number;
          min_amount: number;
          max_discount: number;
          description: string;
        }
      | undefined;

    if (!row) {
      return {
        valid: false,
        code,
        discountRupees: 0,
        finalRupees: baseRupees,
        message: "Invalid or expired coupon code.",
      };
    }

    if (baseRupees < row.min_amount) {
      return {
        valid: false,
        code,
        discountRupees: 0,
        finalRupees: baseRupees,
        message: `Requires minimum order of ₹${row.min_amount}.`,
      };
    }

    let discount =
      row.discount_type === "PERCENT"
        ? Math.round((baseRupees * row.discount_value) / 100)
        : row.discount_value;

    discount = Math.min(discount, row.max_discount, Math.max(0, baseRupees - 1));
    return {
      valid: true,
      code: row.code,
      discountRupees: discount,
      finalRupees: baseRupees - discount,
      message: `${row.description} (-₹${discount})`,
    };
  });
}

export function rowToOrder(row: Record<string, unknown>): PaymentOrder {
  let webhookEvents: { event: string; receivedAt: string }[] = [];
  try {
    webhookEvents = JSON.parse(String(row.webhook_events || "[]"));
  } catch {
    webhookEvents = [];
  }
  return {
    orderId: String(row.order_id),
    idempotencyKey: row.idempotency_key ? String(row.idempotency_key) : undefined,
    txnToken: String(row.txn_token),
    gateway: String(row.gateway) as GatewayProvider,
    amountPaise: Number(row.amount_paise),
    amountRupees: Number(row.amount_rupees),
    discountRupees: Number(row.discount_rupees || 0),
    platformFeeRupees: Number(row.platform_fee_rupees || 0),
    gatewayFeeRupees: Number(row.gateway_fee_rupees || 0),
    mentorEarningRupees: Number(row.mentor_earning_rupees || 0),
    couponCode: String(row.coupon_code || ""),
    currency: "INR",
    mentorSlug: String(row.mentor_slug),
    mentorName: String(row.mentor_name),
    serviceTitle: String(row.service_title),
    userEmail: String(row.user_email || ""),
    status: String(row.status) as PaymentOrder["status"],
    method: row.method ? (String(row.method) as PaymentMethod) : undefined,
    paymentDetail: row.payment_detail ? String(row.payment_detail) : undefined,
    paymentId: row.payment_id ? String(row.payment_id) : undefined,
    signature: row.signature ? String(row.signature) : undefined,
    signatureVerified: Boolean(row.signature_verified),
    webhookEvents,
    createdAt: String(row.created_at),
    paidAt: row.paid_at ? String(row.paid_at) : undefined,
    refundedAt: row.refunded_at ? String(row.refunded_at) : undefined,
  };
}

export function rowToBooking(row: Record<string, unknown>): BookingRecord {
  let roadmap: string[] = [];
  try {
    roadmap = JSON.parse(String(row.roadmap_json || "[]"));
  } catch {
    roadmap = [];
  }
  return {
    id: String(row.id),
    mentorSlug: String(row.mentor_slug),
    mentorName: String(row.mentor_name),
    serviceTitle: String(row.service_title),
    userName: String(row.user_name),
    userEmail: String(row.user_email),
    slotDay: String(row.slot_day),
    slotTime: String(row.slot_time),
    goal: String(row.goal),
    amount: Number(row.amount),
    discountRupees: Number(row.discount_rupees || 0),
    platformFeeRupees: Number(row.platform_fee_rupees || 0),
    mentorEarningRupees: Number(row.mentor_earning_rupees || 0),
    couponCode: String(row.coupon_code || ""),
    gateway: String(row.gateway) as GatewayProvider,
    method: String(row.method) as PaymentMethod,
    paymentDetail: String(row.payment_detail),
    orderId: String(row.order_id),
    paymentId: String(row.payment_id),
    signature: String(row.signature),
    signatureVerified: Boolean(row.signature_verified),
    status: String(row.status || "CONFIRMED") as BookingRecord["status"],
    meetLink: String(row.meet_link),
    roadmap,
    createdAt: String(row.created_at),
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}
