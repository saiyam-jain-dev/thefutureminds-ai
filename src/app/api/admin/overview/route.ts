import { NextResponse } from "next/server";
import { withDbRetry } from "@/lib/db";
import { getGatewayConfig } from "@/lib/payments";
import { getRevenueSettings } from "@/lib/store";

function maskSecret(val: string): string {
  if (!val) return "";
  if (val.length <= 6) return "******";
  return `${val.slice(0, 4)}****${val.slice(-2)}`;
}

export async function GET() {
  const revenue = getRevenueSettings();
  const gw = getGatewayConfig();

  const overview = withDbRetry((db) => {
    const revRow = db
      .prepare(
        `SELECT
           COALESCE(SUM(CASE WHEN status = 'PAID' THEN amount_rupees ELSE 0 END), 0) as gmv,
           COALESCE(SUM(CASE WHEN status = 'PAID' THEN platform_fee_rupees ELSE 0 END), 0) as netRevenue,
           COALESCE(SUM(CASE WHEN status = 'PAID' THEN gateway_fee_rupees ELSE 0 END), 0) as gatewayFees,
           COALESCE(SUM(CASE WHEN status = 'PAID' THEN mentor_earning_rupees ELSE 0 END), 0) as mentorShare,
           SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) as paidCount,
           SUM(CASE WHEN status = 'REFUNDED' THEN 1 ELSE 0 END) as refundedCount
         FROM orders`
      )
      .get() as Record<string, number>;

    const counts = {
      activeMentors: Number(
        (db.prepare("SELECT COUNT(*) as c FROM mentors WHERE status = 'ACTIVE'").get() as { c: number })?.c || 0
      ),
      activeJobs: Number(
        (db.prepare("SELECT COUNT(*) as c FROM jobs WHERE active = 1").get() as { c: number })?.c || 0
      ),
      activePosts: Number(
        (db.prepare("SELECT COUNT(*) as c FROM blog_posts WHERE active = 1").get() as { c: number })?.c || 0
      ),
      registeredUsers: Number(
        (db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number })?.c || 0
      ),
      confirmedBookings: Number(
        (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status IN ('CONFIRMED','COMPLETED')").get() as { c: number })?.c || 0
      ),
    };

    const applications = db
      .prepare("SELECT id, name, email, company, role_title as roleTitle, years_exp as yearsExp, specialties, linkedin, status, created_at as createdAt FROM mentor_applications ORDER BY created_at DESC LIMIT 30")
      .all()
      .map((r) => ({ ...r }));

    const payouts = db
      .prepare("SELECT id, mentor_slug as mentorSlug, mentor_name as mentorName, mentor_email as mentorEmail, amount_rupees as amountRupees, upi_or_bank as upiOrBank, status, reference_id as referenceId, requested_at as requestedAt, processed_at as processedAt FROM payouts ORDER BY requested_at DESC LIMIT 30")
      .all()
      .map((r) => ({ ...r }));

    const coupons = db
      .prepare("SELECT code, discount_type as discountType, discount_value as discountValue, min_amount as minAmount, max_discount as maxDiscount, description, active FROM coupons ORDER BY code ASC")
      .all()
      .map((r) => ({ ...r }));

    return {
      financials: {
        gmvRupees: Number(revRow?.gmv || 0),
        platformRevenueRupees: Number(revRow?.netRevenue || 0),
        gatewayFeesRupees: Number(revRow?.gatewayFees || 0),
        mentorLiabilityRupees: Number(revRow?.mentorShare || 0),
        paidOrdersCount: Number(revRow?.paidCount || 0),
        refundedCount: Number(revRow?.refundedCount || 0),
      },
      counts,
      applications,
      payouts,
      coupons,
    };
  });

  return NextResponse.json({
    ok: true,
    revenueSettings: revenue,
    gateway: {
      mode: gw.mode,
      paytmEnv: gw.paytmEnv,
      razorpayKeyId: gw.razorpayKeyId,
      razorpaySecretMasked: maskSecret(gw.razorpayKeySecret),
      paytmMid: gw.paytmMid,
      paytmKeyMasked: maskSecret(gw.paytmMerchantKey),
    },
    ...overview,
  });
}
