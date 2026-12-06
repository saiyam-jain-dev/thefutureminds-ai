"use client";

import {
  Briefcase,
  CheckCircle2,
  CreditCard,
  DollarSign,
  FileText,
  Layers,
  RefreshCw,
  Settings,
  ShieldCheck,
  Tag,
  TrendingUp,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface AdminOverview {
  revenueSettings: { commissionPercent: number; gatewayFeePercent: number };
  gateway: {
    mode: "sandbox" | "razorpay" | "paytm";
    paytmEnv: "staging" | "production";
    razorpayKeyId: string;
    razorpaySecretMasked: string;
    paytmMid: string;
    paytmKeyMasked: string;
  };
  financials: {
    gmvRupees: number;
    platformRevenueRupees: number;
    gatewayFeesRupees: number;
    mentorLiabilityRupees: number;
    paidOrdersCount: number;
    refundedCount: number;
  };
  counts: {
    activeMentors: number;
    activeJobs: number;
    activePosts: number;
    registeredUsers: number;
    confirmedBookings: number;
  };
  applications: {
    id: string;
    name: string;
    email: string;
    company: string;
    specialties: string;
    linkedin: string;
    status: string;
  }[];
  payouts: {
    id: string;
    mentorSlug: string;
    mentorName: string;
    amountRupees: number;
    upiOrBank: string;
    status: string;
    referenceId: string;
  }[];
  coupons: {
    code: string;
    discountType: string;
    discountValue: number;
    minAmount: number;
    description: string;
    active: number;
  }[];
}

export default function AdminConsolePage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Settings form
  const [commissionPct, setCommissionPct] = useState(20);
  const [gatewayFeePct, setGatewayFeePct] = useState(2);
  const [paymentMode, setPaymentMode] = useState<"sandbox" | "razorpay" | "paytm">("sandbox");
  const [rzpKeyId, setRzpKeyId] = useState("");
  const [rzpSecret, setRzpSecret] = useState("");
  const [paytmMid, setPaytmMid] = useState("");
  const [paytmKey, setPaytmKey] = useState("");

  // Dynamic CMS forms
  const [jobName, setJobName] = useState("");
  const [jobUrl, setJobUrl] = useState("");
  const [jobFocus, setJobFocus] = useState("Generative AI / LLMs");

  const [blogHeadline, setBlogHeadline] = useState("");
  const [blogContent, setBlogContent] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [couponValue, setCouponValue] = useState(25);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    if (!res.ok) return;
    const json = (await res.json()) as AdminOverview;
    setData(json);
    setCommissionPct(json.revenueSettings.commissionPercent);
    setGatewayFeePct(json.revenueSettings.gatewayFeePercent);
    setPaymentMode(json.gateway.mode);
    setRzpKeyId(json.gateway.razorpayKeyId);
    setPaytmMid(json.gateway.paytmMid);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const runAction = async (payload: Record<string, unknown>, successMsg: string) => {
    setNotice(null);
    const res = await fetch("/api/admin/catalog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const out = await res.json();
    if (!res.ok || !out.ok) {
      setNotice(out.error || "Operation failed");
      return;
    }
    setNotice(successMsg);
    load();
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        commissionPercent: commissionPct,
        gatewayFeePercent: gatewayFeePct,
        paymentMode,
        razorpayKeyId: rzpKeyId,
        razorpayKeySecret: rzpSecret,
        paytmMid,
        paytmMerchantKey: paytmKey,
      }),
    });
    if (res.ok) {
      setNotice("Revenue split & payment gateway configuration saved cleanly!");
      load();
    }
  };

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="tag-brand inline-block mb-2">TheFutureMinds.ai · Founder Console</span>
            <h1 className="font-manrope text-3xl font-black text-slate-950">
              Business Revenue, Approvals, CMS &amp; Gateway Settings
            </h1>
          </div>
          <button
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Metrics
          </button>
        </div>

        {notice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800">
            {notice}
          </div>
        )}

        {/* Revenue & Marketplace KPIs */}
        {data && (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#090D16] text-white border border-slate-800 p-5">
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                Gross Merchandise Value
              </p>
              <p className="text-2xl font-black text-white mt-1">₹{data.financials.gmvRupees}</p>
              <p className="text-[11px] text-slate-400 mt-1">
                {data.financials.paidOrdersCount} paid · {data.financials.refundedCount} refunded
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-5">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-indigo-600" />
                Net Platform Revenue ({data.revenueSettings.commissionPercent}%)
              </p>
              <p className="text-2xl font-black text-indigo-600 mt-1">
                ₹{data.financials.platformRevenueRupees}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                PG Fees: ₹{data.financials.gatewayFeesRupees}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-5">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                Mentor Earnings Share
              </p>
              <p className="text-2xl font-black text-emerald-600 mt-1">
                ₹{data.financials.mentorLiabilityRupees}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">Disbursed via payouts ledger</p>
            </div>
            <div className="rounded-2xl bg-white border border-slate-200 p-5">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-violet-600" />
                Dynamic SQLite Catalog
              </p>
              <p className="text-lg font-black text-slate-950 mt-1">
                {data.counts.activeMentors} Mentors · {data.counts.activeJobs} Jobs
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                {data.counts.activePosts} Articles · {data.counts.registeredUsers} Users
              </p>
            </div>
          </section>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Mentor Onboarding Queue */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              Mentor Applications Queue ({data?.applications.length || 0})
            </h2>
            {!data?.applications.length ? (
              <p className="text-xs text-slate-500">No mentor applications pending yet.</p>
            ) : (
              <div className="space-y-3">
                {data.applications.map((app) => (
                  <div key={app.id} className="rounded-xl border border-slate-200 p-4 text-xs space-y-2">
                    <div className="flex justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-950">
                          {app.name} · {app.company}
                        </p>
                        <p className="text-slate-500">
                          {app.email} · {app.specialties}
                        </p>
                      </div>
                      <span className="font-mono font-bold text-indigo-600">{app.status}</span>
                    </div>
                    {app.status === "UNDER_REVIEW" && (
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() =>
                            runAction(
                              { action: "approve_mentor", applicationId: app.id },
                              `Approved ${app.name}! Live mentor page & search index updated.`
                            )
                          }
                          className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5"
                        >
                          Approve &amp; Publish Live
                        </button>
                        <button
                          onClick={() =>
                            runAction(
                              { action: "reject_mentor", applicationId: app.id },
                              `Marked application ${app.id} rejected.`
                            )
                          }
                          className="rounded-lg bg-red-50 border border-red-200 text-red-700 font-bold px-3 py-1.5"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Payout Requests */}
          <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Mentor Payout Withdrawals ({data?.payouts.length || 0})
            </h2>
            {!data?.payouts.length ? (
              <p className="text-xs text-slate-500">No withdrawal requests from mentors yet.</p>
            ) : (
              <div className="space-y-3">
                {data.payouts.map((p) => (
                  <div key={p.id} className="rounded-xl border border-slate-200 p-4 text-xs flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-slate-950">
                        {p.mentorName} · ₹{p.amountRupees}
                      </p>
                      <p className="text-slate-500">
                        To: {p.upiOrBank} · {p.status} {p.referenceId ? `(${p.referenceId})` : ""}
                      </p>
                    </div>
                    {p.status === "REQUESTED" && (
                      <button
                        onClick={() =>
                          runAction({ action: "process_payout", payoutId: p.id }, `Paid ₹${p.amountRupees} to ${p.mentorName}!`)
                        }
                        className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5"
                      >
                        Mark Paid + UTR
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Dynamic CMS Publishers */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(
                { action: "add_job", name: jobName, careersUrl: jobUrl, focus: jobFocus, hasInternship: true },
                `Published ${jobName} live to /jobs!`
              ).then(() => {
                setJobName("");
                setJobUrl("");
              });
            }}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3"
          >
            <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-600" />
              Add Live Job Portal
            </h2>
            <input
              type="text"
              required
              placeholder="Company Name (e.g. Anthropic)"
              value={jobName}
              onChange={(e) => setJobName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
            />
            <input
              type="url"
              required
              placeholder="https://company.com/careers"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
            />
            <input
              type="text"
              value={jobFocus}
              onChange={(e) => setJobFocus(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-950 hover:bg-indigo-600 text-white font-bold py-2 text-xs"
            >
              Publish Job to SQLite
            </button>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(
                { action: "publish_blog", headline: blogHeadline, content: blogContent },
                `Published article "${blogHeadline}" live to /blog!`
              ).then(() => {
                setBlogHeadline("");
                setBlogContent("");
              });
            }}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3"
          >
            <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              Publish Career Guide
            </h2>
            <input
              type="text"
              required
              placeholder="Article Headline"
              value={blogHeadline}
              onChange={(e) => setBlogHeadline(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
            />
            <textarea
              rows={3}
              required
              placeholder="Full article insights & checklist (15+ chars)..."
              value={blogContent}
              onChange={(e) => setBlogContent(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-950 hover:bg-indigo-600 text-white font-bold py-2 text-xs"
            >
              Publish Article Live
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
              <Tag className="w-4 h-4 text-indigo-600" />
              Promo Coupons ({data?.coupons.length || 0})
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runAction(
                  { action: "create_coupon", code: couponCode, discountValue: couponValue },
                  `Coupon ${couponCode.toUpperCase()} active in checkout!`
                ).then(() => setCouponCode(""));
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                required
                placeholder="CODE"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-mono uppercase"
              />
              <input
                type="number"
                min={5}
                value={couponValue}
                onChange={(e) => setCouponValue(Number(e.target.value))}
                className="w-20 rounded-xl border border-slate-200 px-2 py-2 text-xs"
              />
              <button className="rounded-xl bg-indigo-600 text-white font-bold px-3 text-xs">
                Add ₹
              </button>
            </form>
            <div className="space-y-1.5 pt-2">
              {data?.coupons.map((c) => (
                <div key={c.code} className="flex items-center justify-between text-xs bg-slate-50 px-3 py-1.5 rounded-lg">
                  <span className="font-mono font-bold text-slate-800">
                    {c.code} (-{c.discountType === "PERCENT" ? `${c.discountValue}%` : `₹${c.discountValue}`})
                  </span>
                  <button
                    type="button"
                    onClick={() => runAction({ action: "toggle_coupon", code: c.code }, `Toggled ${c.code}`)}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      c.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {c.active ? "ACTIVE" : "PAUSED"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Platform Revenue & Live Payment Gateway Config */}
        <form onSubmit={saveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-600" />
              Revenue Split &amp; Payment Gateway Credentials (Live / Sandbox)
            </h2>
            <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
              Active Mode: {paymentMode.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">
                Platform Commission (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={commissionPct}
                onChange={(e) => setCommissionPct(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">
                Gateway Processing Fee (%)
              </label>
              <input
                type="number"
                min={0}
                max={10}
                value={gatewayFeePct}
                onChange={(e) => setGatewayFeePct(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Checkout Gateway Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value as "sandbox" | "razorpay" | "paytm")}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold"
              >
                <option value="sandbox">Cryptographic Sandbox (Zero-Key Local)</option>
                <option value="razorpay">Live / Test Razorpay SDK + Orders API</option>
                <option value="paytm">Live / Staging Paytm PG InitiateTransaction</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-800">Razorpay Keys (from Razorpay Dashboard)</p>
              <input
                type="text"
                placeholder="RAZORPAY_KEY_ID (e.g. rzp_test_...)"
                value={rzpKeyId}
                onChange={(e) => setRzpKeyId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono"
              />
              <input
                type="password"
                placeholder={data?.gateway.razorpaySecretMasked || "RAZORPAY_KEY_SECRET"}
                value={rzpSecret}
                onChange={(e) => setRzpSecret(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono"
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-800">Paytm Merchant Keys (from Paytm Business)</p>
              <input
                type="text"
                placeholder="PAYTM_MID"
                value={paytmMid}
                onChange={(e) => setPaytmMid(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono"
              />
              <input
                type="password"
                placeholder={data?.gateway.paytmKeyMasked || "PAYTM_MERCHANT_KEY"}
                value={paytmKey}
                onChange={(e) => setPaytmKey(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 text-sm transition-colors"
          >
            Save Commission &amp; Gateway Settings
          </button>
        </form>
      </div>
    </div>
  );
}
