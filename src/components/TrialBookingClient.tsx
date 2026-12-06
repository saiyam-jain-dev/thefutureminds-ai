"use client";

import { Calendar, CheckCircle2, Clock, Download, ShieldCheck, Tag, Video } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { GatewayProvider, PaymentMethod } from "@/lib/store";
import {
  CreatedOrderPayload,
  PaymentGatewayModal,
  VerifiedGatewayResult,
} from "./PaymentGatewayModal";

interface LiveOrderResponse extends CreatedOrderPayload {
  checkoutMode?: "live-razorpay" | "live-paytm" | "sandbox";
}

interface BookingResponse {
  id: string;
  mentorName: string;
  serviceTitle: string;
  slotDay: string;
  slotTime: string;
  meetLink: string;
  amount: number;
  discountRupees?: number;
  couponCode?: string;
  gateway: GatewayProvider;
  method: PaymentMethod;
  paymentDetail: string;
  orderId: string;
  paymentId: string;
  signature: string;
  signatureVerified: boolean;
  roadmap?: string[];
}

function downloadIcsFile(booking: BookingResponse) {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TheFutureMinds.ai//Mentorship//EN",
    "BEGIN:VEVENT",
    `UID:${booking.id}@thefutureminds.ai`,
    `SUMMARY:1:1 Mentorship with ${booking.mentorName}`,
    `DESCRIPTION:${booking.serviceTitle} | Meet: ${booking.meetLink} | Order: ${booking.orderId}`,
    `LOCATION:${booking.meetLink}`,
    "DTSTART:20261212T143000Z",
    "DTEND:20261212T150000Z",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `thefutureminds-${booking.id}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    const win = window as unknown as { Razorpay?: unknown };
    if (win.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function TrialBookingClient({
  slug,
  mentorName,
  headline,
  image,
  schedule,
  serviceId,
  serviceTitle,
  amountRupees,
  initialDay,
  initialTime,
}: {
  slug: string;
  mentorName: string;
  headline: string;
  image: string;
  schedule: Record<string, string[]>;
  serviceId?: string;
  serviceTitle?: string;
  amountRupees?: number;
  initialDay?: string;
  initialTime?: string;
}) {
  const dayKeys = Object.keys(schedule).filter((d) => (schedule[d] || []).length > 0);
  const fallbackDays = dayKeys.length ? dayKeys : ["Sat", "Sun"];
  const defaultDay = initialDay && fallbackDays.includes(initialDay) ? initialDay : fallbackDays[0];
  const daySlots = schedule[defaultDay]?.length ? schedule[defaultDay] : ["6:00 PM", "8:00 PM"];

  const [slotDay, setSlotDay] = useState(defaultDay);
  const [slotTime, setSlotTime] = useState(
    initialTime && daySlots.includes(initialTime) ? initialTime : daySlots[0]
  );
  const [takenSlots, setTakenSlots] = useState<{ slotDay: string; slotTime: string }[]>([]);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [goal, setGoal] = useState("Resume review, roadmap, and interview prep");
  const [gateway, setGateway] = useState<GatewayProvider>("razorpay");

  const [couponInput, setCouponInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountRupees: number;
    finalRupees: number;
    message: string;
  } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [creatingOrder, setCreatingOrder] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<LiveOrderResponse | null>(null);
  const [confirmed, setConfirmed] = useState<BookingResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const basePrice = amountRupees ?? 99;
  const displayPrice = appliedPromo ? appliedPromo.finalRupees : basePrice;
  const displayService = serviceTitle ?? "1:1 Trial Mentorship Session (30 min)";
  const currentDaySlots = schedule[slotDay]?.length ? schedule[slotDay] : ["6:00 PM", "8:00 PM"];

  useEffect(() => {
    fetch(`/api/bookings/availability?slug=${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.takenSlots) setTakenSlots(d.takenSlots);
      })
      .catch(() => {});

    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) {
          setUserName((prev) => prev || d.user.name);
          setUserEmail((prev) => prev || d.user.email);
        }
      })
      .catch(() => {});
  }, [slug]);

  const isSlotTaken = (day: string, time: string) =>
    takenSlots.some((s) => s.slotDay === day && s.slotTime === time);

  const handleApplyCoupon = async () => {
    setPromoError(null);
    if (!couponInput.trim()) {
      setAppliedPromo(null);
      return;
    }
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponInput.trim(), amountRupees: basePrice }),
    });
    const data = await res.json();
    if (!data.valid) {
      setAppliedPromo(null);
      setPromoError(data.message || "Invalid promo code");
      return;
    }
    setAppliedPromo(data);
    setIdempotencyKey(null);
  };

  const handlePaymentCaptured = async (payment: VerifiedGatewayResult) => {
    const res = await fetch("/api/trial-booking/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mentorSlug: slug,
        userName,
        userEmail,
        slotDay,
        slotTime,
        goal,
        orderId: payment.orderId,
        paymentId: payment.paymentId,
        signature: payment.signature,
        method: payment.method,
        paymentDetail: payment.paymentDetail,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErrorMsg(data.error || "Signature verification failed.");
      setActiveOrder(null);
      return;
    }
    setActiveOrder(null);
    setConfirmed(data.booking);
  };

  const handleOpenGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (isSlotTaken(slotDay, slotTime)) {
      setErrorMsg(`Slot ${slotDay} at ${slotTime} is already reserved. Pick an open slot.`);
      return;
    }
    setCreatingOrder(true);
    try {
      const idemKey = idempotencyKey || `${slug}_${slotDay}_${slotTime}_${Date.now()}`;
      setIdempotencyKey(idemKey);
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mentorSlug: slug,
          gateway,
          serviceId,
          couponCode: appliedPromo?.code || undefined,
          idempotencyKey: idemKey,
          slotDay,
          slotTime,
          userEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Could not create payment order.");
        return;
      }

      const orderPayload = data.order as LiveOrderResponse;
      if (orderPayload.checkoutMode === "live-razorpay") {
        const loaded = await loadRazorpayScript();
        if (loaded) {
          const Rzp = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
          const rzp = new Rzp({
            key: orderPayload.keyId,
            amount: orderPayload.amountPaise,
            currency: "INR",
            name: "TheFutureMinds.ai",
            description: `${orderPayload.serviceTitle} with ${orderPayload.mentorName}`,
            order_id: orderPayload.orderId,
            prefill: { name: userName, email: userEmail },
            theme: { color: "#4F46E5" },
            handler: async (resp: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              const vRes = await fetch("/api/payments/verify-razorpay", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(resp),
              });
              const vData = await vRes.json();
              if (!vRes.ok || !vData.ok) {
                setErrorMsg(vData.error || "Razorpay verification failed.");
                return;
              }
              await handlePaymentCaptured(vData);
            },
          });
          rzp.open();
          return;
        }
      }

      setActiveOrder(orderPayload);
    } finally {
      setCreatingOrder(false);
    }
  };

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <Link
          href={`/mentor/${slug}`}
          className="text-xs font-semibold text-slate-500 hover:text-indigo-600 mb-6 inline-block"
        >
          ← Back to {mentorName}
        </Link>

        {confirmed ? (
          <div className="bg-white rounded-3xl border border-emerald-200 p-8 shadow-sm text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              HMAC-SHA256 Verified &amp; Slot Locked
            </span>
            <h1 className="text-2xl font-black text-slate-950 mb-1">
              Booking &amp; Payment Confirmed!
            </h1>
            <p className="text-sm text-slate-600 mb-6">
              {confirmed.serviceTitle} with{" "}
              <span className="font-semibold">{confirmed.mentorName}</span>
            </p>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 text-left space-y-2 max-w-lg mx-auto text-xs sm:text-sm">
              <p>
                <span className="text-slate-500">Slot:</span>{" "}
                <span className="font-bold">
                  {confirmed.slotDay} at {confirmed.slotTime}
                </span>
              </p>
              <p>
                <span className="text-slate-500">Amount Paid:</span>{" "}
                <span className="font-bold">₹{confirmed.amount}/-</span> via{" "}
                <span className="font-semibold uppercase">{confirmed.gateway}</span> (
                {confirmed.method} · {confirmed.paymentDetail})
              </p>
              <p>
                <span className="text-slate-500">Order ID:</span>{" "}
                <span className="font-mono text-xs">{confirmed.orderId}</span>
              </p>
              <p>
                <span className="text-slate-500">Payment ID:</span>{" "}
                <span className="font-mono text-xs">{confirmed.paymentId}</span>
              </p>
              <p>
                <span className="text-slate-500">Meeting Link:</span>{" "}
                <span className="font-mono text-xs text-indigo-600">{confirmed.meetLink}</span>
              </p>
            </div>

            {confirmed.roadmap && confirmed.roadmap.length > 0 && (
              <div className="mt-5 rounded-2xl bg-indigo-50/60 border border-indigo-200 p-4 max-w-lg mx-auto text-left">
                <p className="text-xs font-bold text-indigo-900 mb-2">Session Preparation Plan</p>
                <ul className="space-y-1 text-xs text-indigo-800">
                  {confirmed.roadmap.map((r) => (
                    <li key={r}>· {r}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => downloadIcsFile(confirmed)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 font-semibold px-5 py-2.5 text-sm"
              >
                <Download className="w-4 h-4" />
                Download .ics Calendar
              </button>
              <Link
                href="/dashboard"
                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 text-sm"
              >
                Manage in Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-4 pb-6 border-b border-slate-100 mb-6">
              {image ? (
                <img
                  src={image}
                  alt={mentorName}
                  className="w-16 h-16 rounded-2xl object-cover bg-slate-100"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white font-black flex items-center justify-center text-lg flex-none">
                  {mentorName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <span className="tag-brand !text-[10px] !py-0.5 !px-2.5">{displayService}</span>
                <h1 className="font-manrope text-xl sm:text-2xl font-black text-slate-950 mt-1">
                  Book Session with {mentorName}
                </h1>
                <p className="text-xs text-slate-500">{headline}</p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleOpenGateway} className="space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2.5">
                  <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                  Select Day ({fallbackDays.length} active days)
                </label>
                <div className="flex flex-wrap gap-2">
                  {fallbackDays.map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() => {
                        setSlotDay(d);
                        const first = schedule[d]?.[0];
                        if (first) setSlotTime(first);
                        setIdempotencyKey(null);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                        slotDay === d
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  Select Time Slot (IST)
                </label>
                <div className="flex flex-wrap gap-2">
                  {currentDaySlots.map((t) => {
                    const taken = isSlotTaken(slotDay, t);
                    return (
                      <button
                        type="button"
                        key={t}
                        disabled={taken}
                        onClick={() => {
                          setSlotTime(t);
                          setIdempotencyKey(null);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                          taken
                            ? "bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed"
                            : slotTime === t
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                        }`}
                      >
                        {t}
                        {taken ? " (Booked)" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Your Name</label>
                  <input
                    type="text"
                    required
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">Your Email</label>
                  <input
                    type="email"
                    required
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="you@thefutureminds.ai"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Session Agenda / Goal
                </label>
                <textarea
                  rows={2}
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
                />
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 space-y-2 bg-slate-50/70">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-indigo-600" />
                  Promo Code (Try <span className="font-mono text-indigo-600">TFMFIRST</span> or{" "}
                  <span className="font-mono text-indigo-600">FUTURE20</span>)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code..."
                    className="flex-1 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-mono uppercase outline-none focus:border-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="rounded-xl bg-slate-900 hover:bg-indigo-600 text-white font-bold px-4 py-2 text-xs transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {appliedPromo && (
                  <p className="text-[11px] font-semibold text-emerald-700">
                    Applied {appliedPromo.code}: {appliedPromo.message}
                  </p>
                )}
                {promoError && <p className="text-[11px] font-semibold text-red-600">{promoError}</p>}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2">
                  Payment Gateway Provider
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setGateway("razorpay");
                      setIdempotencyKey(null);
                    }}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      gateway === "razorpay"
                        ? "border-blue-600 bg-blue-50/70"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <p className="text-xs font-black text-blue-900">Razorpay Checkout</p>
                    <p className="text-[11px] text-slate-500">UPI, Cards (3DS OTP), NetBanking</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGateway("paytm");
                      setIdempotencyKey(null);
                    }}
                    className={`rounded-xl border p-3 text-left transition-all ${
                      gateway === "paytm"
                        ? "border-[#00BAF2] bg-sky-50/70"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <p className="text-xs font-black text-[#002970]">Paytm Payment Gateway</p>
                    <p className="text-[11px] text-slate-500">Paytm UPI/QR, Cards, NetBanking</p>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-xs text-slate-700">
                  <Video className="w-4 h-4 text-indigo-600" />
                  <span>{displayService} · Atomic Slot Lock</span>
                </div>
                <div className="text-right">
                  {appliedPromo && (
                    <span className="text-xs line-through text-slate-400 mr-2">₹{basePrice}</span>
                  )}
                  <span className="text-lg font-black text-indigo-600">₹{displayPrice}/-</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingOrder}
                className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-3.5 text-sm transition-all shadow-sm"
              >
                {creatingOrder
                  ? "Creating Payment Order..."
                  : `Proceed to Pay ₹${displayPrice} (${gateway === "paytm" ? "Paytm" : "Razorpay"})`}
              </button>
            </form>
          </div>
        )}
      </div>

      {activeOrder && (
        <PaymentGatewayModal
          order={activeOrder}
          userEmail={userEmail}
          onClose={() => setActiveOrder(null)}
          onSuccess={handlePaymentCaptured}
        />
      )}
    </div>
  );
}
