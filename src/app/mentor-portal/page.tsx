"use client";

import { Calendar, CheckCircle2, CreditCard, DollarSign, Plus, Save, UserCheck, Wallet } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface MentorOption {
  slug: string;
  name: string;
  headline: string;
}

interface BookingItem {
  id: string;
  userName: string;
  userEmail: string;
  serviceTitle: string;
  slotDay: string;
  slotTime: string;
  amount: number;
  mentorEarningRupees: number;
  status: string;
  meetLink: string;
}

interface PayoutItem {
  id: string;
  amountRupees: number;
  upiOrBank: string;
  status: string;
  referenceId?: string;
  requestedAt: string;
}

const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const ALL_TIMES = ["9:00 AM", "11:00 AM", "6:00 PM", "8:00 PM", "9:30 PM"];

export default function MentorPortalPage() {
  const [selectedSlug, setSelectedSlug] = useState("sachinrathee");
  const [choices, setChoices] = useState<MentorOption[]>([]);
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [toolsCsv, setToolsCsv] = useState("");
  const [trialPrice, setTrialPrice] = useState(99);
  const [schedule, setSchedule] = useState<Record<string, string[]>>({});
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [payouts, setPayouts] = useState<PayoutItem[]>([]);
  const [services, setServices] = useState<{ id: string; title: string; price: number; duration: number | null }[]>([]);
  const [wallet, setWallet] = useState({
    grossSalesRupees: 0,
    totalEarnedRupees: 0,
    withdrawnOrPendingRupees: 0,
    availableBalanceRupees: 0,
  });

  const [newSvcTitle, setNewSvcTitle] = useState("");
  const [newSvcPrice, setNewSvcPrice] = useState(499);
  const [newSvcDur, setNewSvcDur] = useState(45);
  const [payoutAmt, setPayoutAmt] = useState(0);
  const [payoutUpi, setPayoutUpi] = useState("mentor@okaxis");
  const [notice, setNotice] = useState<string | null>(null);

  const loadPortal = useCallback(async (slug: string) => {
    const res = await fetch(`/api/mentor-portal?slug=${encodeURIComponent(slug)}`);
    if (!res.ok) return;
    const data = await res.json();
    if (data.mentor) {
      setHeadline(data.mentor.headline || "");
      setBio(data.mentor.bio || "");
      setTrialPrice(data.mentor.trialPriceRupees || 99);
      try {
        setToolsCsv(JSON.parse(data.mentor.tools || "[]").join(", "));
      } catch {
        setToolsCsv("");
      }
      setServices(data.mentor.services || []);
    }
    setSchedule(data.schedule || {});
    setChoices(data.mentorChoices || []);
    setBookings(data.bookings || []);
    setPayouts(data.payouts || []);
    if (data.wallet) {
      setWallet(data.wallet);
      setPayoutAmt(data.wallet.availableBalanceRupees || 0);
    }
  }, []);

  useEffect(() => {
    loadPortal(selectedSlug);
  }, [selectedSlug, loadPortal]);

  const toggleSlot = (day: string, time: string) => {
    setSchedule((prev) => {
      const cur = prev[day] || [];
      const exists = cur.includes(time);
      return { ...prev, [day]: exists ? cur.filter((x) => x !== time) : [...cur, time] };
    });
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/mentor-portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_profile",
        mentorSlug: selectedSlug,
        headline,
        bio,
        trialPriceRupees: trialPrice,
        toolsCsv,
      }),
    });
    if (res.ok) {
      setNotice("Mentor profile & search index updated live across cluster!");
      loadPortal(selectedSlug);
    }
  };

  const saveSchedule = async () => {
    setNotice(null);
    const res = await fetch("/api/mentor-portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_schedule", mentorSlug: selectedSlug, schedule }),
    });
    if (res.ok) setNotice("Weekly availability calendar saved to database!");
  };

  const addService = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/mentor-portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_service",
        mentorSlug: selectedSlug,
        title: newSvcTitle,
        priceRupees: newSvcPrice,
        duration: newSvcDur,
      }),
    });
    if (res.ok) {
      setNewSvcTitle("");
      setNotice("New 1:1 paid service package published!");
      loadPortal(selectedSlug);
    }
  };

  const completeBooking = async (bookingId: string) => {
    await fetch("/api/mentor-portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "complete_session", mentorSlug: selectedSlug, bookingId }),
    });
    setNotice("Session marked COMPLETED!");
    loadPortal(selectedSlug);
  };

  const requestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const res = await fetch("/api/mentor-portal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "request_payout",
        mentorSlug: selectedSlug,
        amountRupees: payoutAmt,
        upiOrBank: payoutUpi,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Payout request failed");
      return;
    }
    setNotice(`Payout requested: ${data.payoutId} (Process it from Admin Console)`);
    loadPortal(selectedSlug);
  };

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="tag-brand inline-block mb-2">Mentor Studio · Two-Sided Marketplace</span>
            <h1 className="font-manrope text-3xl font-black text-slate-950">
              Mentor Operations, Schedule &amp; Payouts
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 outline-none focus:border-indigo-600"
            >
              {choices.map((m) => (
                <option key={m.slug} value={m.slug}>
                  {m.name} ({m.slug})
                </option>
              ))}
            </select>
            <Link
              href={`/mentor/${selectedSlug}`}
              className="rounded-xl bg-slate-950 hover:bg-indigo-600 text-white font-semibold px-4 py-2 text-xs transition-colors"
            >
              View Live Profile →
            </Link>
          </div>
        </div>

        {notice && (
          <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-xs font-bold text-indigo-800">
            {notice}
          </div>
        )}

        {/* Wallet KPIs */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-indigo-600" />
              Gross Bookings
            </p>
            <p className="text-2xl font-black text-slate-950 mt-1">₹{wallet.grossSalesRupees}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-emerald-600" />
              Net Earned (After Fee)
            </p>
            <p className="text-2xl font-black text-emerald-600 mt-1">₹{wallet.totalEarnedRupees}</p>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-violet-600" />
              Withdrawn / Pending
            </p>
            <p className="text-2xl font-black text-violet-600 mt-1">₹{wallet.withdrawnOrPendingRupees}</p>
          </div>
          <div className="rounded-2xl bg-[#090D16] text-white border border-slate-800 p-5">
            <p className="text-xs text-slate-400">Available Wallet Balance</p>
            <p className="text-2xl font-black text-cyan-400 mt-1">₹{wallet.availableBalanceRupees}</p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Profile Editor */}
          <form onSubmit={saveProfile} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-indigo-600" />
              Edit Public Mentor Profile
            </h2>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Headline (Role @ Company)</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Trial Price (₹)</label>
                <input
                  type="number"
                  min={49}
                  value={trialPrice}
                  onChange={(e) => setTrialPrice(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Skills / Tools (CSV)</label>
                <input
                  type="text"
                  value={toolsCsv}
                  onChange={(e) => setToolsCsv(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Bio</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 text-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Profile to DB
            </button>
          </form>

          {/* Payout Withdrawal + Services */}
          <div className="space-y-6">
            <form onSubmit={requestPayout} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-emerald-600" />
                Request Mentor Payout
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="number"
                  min={1}
                  required
                  value={payoutAmt}
                  onChange={(e) => setPayoutAmt(Number(e.target.value))}
                  placeholder="Amount ₹"
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
                />
                <input
                  type="text"
                  required
                  value={payoutUpi}
                  onChange={(e) => setPayoutUpi(e.target.value)}
                  placeholder="UPI VPA or Bank Acct"
                  className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
                />
              </div>
              <button
                type="submit"
                disabled={wallet.availableBalanceRupees <= 0}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold px-5 py-2.5 text-xs transition-colors"
              >
                Withdraw ₹{payoutAmt}
              </button>
              {payouts.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  {payouts.slice(0, 3).map((p) => (
                    <div key={p.id} className="flex justify-between text-xs text-slate-600">
                      <span>
                        ₹{p.amountRupees} → {p.upiOrBank}
                      </span>
                      <span className="font-mono font-bold text-indigo-600">
                        {p.status} {p.referenceId ? `(${p.referenceId})` : ""}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </form>

            <form onSubmit={addService} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
              <h2 className="text-base font-bold text-slate-950 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                1:1 Paid Service Packages ({services.length})
              </h2>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="e.g. System Design Mock"
                  value={newSvcTitle}
                  onChange={(e) => setNewSvcTitle(e.target.value)}
                  className="col-span-3 sm:col-span-1 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
                />
                <input
                  type="number"
                  required
                  min={99}
                  value={newSvcPrice}
                  onChange={(e) => setNewSvcPrice(Number(e.target.value))}
                  placeholder="Price ₹"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
                />
                <input
                  type="number"
                  required
                  min={15}
                  value={newSvcDur}
                  onChange={(e) => setNewSvcDur(Number(e.target.value))}
                  placeholder="Mins"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-slate-950 hover:bg-indigo-600 text-white font-bold px-4 py-2 text-xs transition-colors"
              >
                Add Service Package
              </button>
            </form>
          </div>
        </div>

        {/* Schedule Editor */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              Weekly Open Slots Matrix
            </h2>
            <button
              type="button"
              onClick={saveSchedule}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 text-xs"
            >
              Save Weekly Schedule
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
            {ALL_DAYS.map((day) => (
              <div key={day} className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/50">
                <p className="text-xs font-black text-slate-900">{day}</p>
                <div className="space-y-1.5">
                  {ALL_TIMES.map((time) => {
                    const active = (schedule[day] || []).includes(time);
                    return (
                      <button
                        key={time}
                        type="button"
                        onClick={() => toggleSlot(day, time)}
                        className={`w-full rounded-lg py-1.5 text-[11px] font-bold border transition-colors ${
                          active
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-slate-500 border-slate-200 hover:border-indigo-300"
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Mentee Sessions */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-950 mb-4">
            Booked Mentee Sessions ({bookings.length})
          </h2>
          {bookings.length === 0 ? (
            <p className="text-xs text-slate-500">No bookings for this mentor yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div key={b.id} className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-slate-950">
                      {b.userName} ({b.userEmail}) · {b.serviceTitle}
                    </p>
                    <p className="text-slate-500 mt-0.5">
                      {b.slotDay} at {b.slotTime} · Paid ₹{b.amount} · Net Mentor Share ₹
                      {b.mentorEarningRupees} · {b.status}
                    </p>
                  </div>
                  {b.status === "CONFIRMED" && (
                    <button
                      type="button"
                      onClick={() => completeBooking(b.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Completed
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
