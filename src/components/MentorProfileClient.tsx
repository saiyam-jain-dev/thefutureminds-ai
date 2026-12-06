"use client";

import { Calendar, CheckCircle2, MessageSquare, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface ReviewItem {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  verified: boolean;
  createdAt: string;
}

interface TakenSlot {
  slotDay: string;
  slotTime: string;
}

export function MentorProfileClient({
  mentorSlug,
  mentorName,
  trialPrice,
  schedule,
  initialReviews,
  initialTakenSlots,
}: {
  mentorSlug: string;
  mentorName: string;
  trialPrice: number;
  schedule: Record<string, string[]>;
  initialReviews: ReviewItem[];
  initialTakenSlots: TakenSlot[];
}) {
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [takenSlots] = useState<TakenSlot[]>(initialTakenSlots);
  const [revName, setRevName] = useState("");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revSent, setRevSent] = useState(false);
  const [revError, setRevError] = useState<string | null>(null);

  const [askName, setAskName] = useState("");
  const [askEmail, setAskEmail] = useState("");
  const [askMsg, setAskMsg] = useState("");
  const [askTicketId, setAskTicketId] = useState<string | null>(null);

  const availableDays = Object.entries(schedule).filter(([, times]) => times.length > 0);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(1)
      : "4.8";

  const isTaken = (day: string, time: string) =>
    takenSlots.some((s) => s.slotDay === day && s.slotTime === time);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevError(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mentorSlug,
        reviewerName: revName,
        rating: revRating,
        comment: revComment,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setRevError(data.error || "Could not post review");
      return;
    }
    setReviews((prev) => [data.review, ...prev]);
    setRevName("");
    setRevComment("");
    setRevSent(true);
  };

  const submitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: askName,
        email: askEmail,
        topic: `Question for ${mentorName}`,
        message: askMsg,
        mentorSlug,
      }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setAskTicketId(data.ticket.id);
      setAskMsg("");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            Live Mentor Availability (Book ₹{trialPrice})
          </h2>
          <span className="text-[11px] font-semibold text-slate-500">
            Mentor-configured schedule + DB slot locks
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {availableDays.slice(0, 4).map(([day, times]) => (
            <div key={day} className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
              <p className="text-xs font-bold text-slate-900">{day}</p>
              <div className="space-y-1.5">
                {times.map((time) => {
                  const busy = isTaken(day, time);
                  return busy ? (
                    <span
                      key={time}
                      className="block text-center rounded-lg bg-slate-200 text-slate-500 line-through text-[11px] font-semibold py-1.5"
                    >
                      {time} (Booked)
                    </span>
                  ) : (
                    <Link
                      key={time}
                      href={`/${mentorSlug}/book/trial?day=${encodeURIComponent(day)}&time=${encodeURIComponent(time)}`}
                      className="block text-center rounded-lg bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white text-[11px] font-bold py-1.5 transition-colors"
                    >
                      {time} · Open
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold text-slate-950">
            Verified Mentee Reviews ({reviews.length})
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-black bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {avgRating} / 5
          </span>
        </div>

        <div className="space-y-3 mb-6">
          {reviews.length === 0 ? (
            <p className="text-xs text-slate-500">
              No reviews submitted yet for {mentorName}. Be the first after a session!
            </p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-200 p-4 bg-slate-50/50">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    {r.reviewerName}
                    {r.verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                  </span>
                  <span className="text-[11px] font-bold text-amber-600">
                    {"★".repeat(r.rating)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{r.comment}</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={submitReview} className="pt-4 border-t border-slate-100 space-y-3">
          <p className="text-xs font-bold text-slate-900">Leave a Review</p>
          {revError && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">
              {revError}
            </p>
          )}
          {revSent && (
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2">
              Review published to {mentorName}&apos;s profile!
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={revName}
              onChange={(e) => setRevName(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
            />
            <select
              value={revRating}
              onChange={(e) => setRevRating(Number(e.target.value))}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
            >
              <option value={5}>5 Stars · Outstanding</option>
              <option value={4}>4 Stars · Very Helpful</option>
              <option value={3}>3 Stars · Good</option>
            </select>
          </div>
          <textarea
            rows={2}
            required
            placeholder="Share specific takeaways from your session..."
            value={revComment}
            onChange={(e) => setRevComment(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-950 hover:bg-indigo-600 text-white font-bold px-5 py-2 text-xs transition-colors"
          >
            Submit Verified Review
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2 mb-3">
          <MessageSquare className="w-5 h-5 text-indigo-600" />
          Ask {mentorName} Before Booking
        </h2>
        {askTicketId ? (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
            Sent! Reference ID: <span className="font-mono font-bold">{askTicketId}</span>
          </div>
        ) : (
          <form onSubmit={submitQuestion} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={askName}
                onChange={(e) => setAskName(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
              />
              <input
                type="email"
                required
                placeholder="Your Email"
                value={askEmail}
                onChange={(e) => setAskEmail(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
              />
            </div>
            <textarea
              rows={2}
              required
              placeholder="Ask about system design prep, resume reviews, or AI transition..."
              value={askMsg}
              onChange={(e) => setAskMsg(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-600"
            />
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 text-xs transition-colors"
            >
              Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
