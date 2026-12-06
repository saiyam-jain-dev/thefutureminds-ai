"use client";

import { Calendar, CheckCircle2, Clock, Globe, Sparkles, Users, XCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface WorkshopMeta {
  slug: string;
  title: string;
  subtitle: string;
  mentorSlug: string;
  mentorName: string;
  mentorRole: string;
  scheduleLabel: string;
  durationLabel: string;
  maxSeats: number;
}

export default function WorkshopPage() {
  const [workshop, setWorkshop] = useState<WorkshopMeta>({
    slug: "ai-transition-2026",
    title: "How to Transition into AI in 2026",
    subtitle:
      "Learn which AI role fits you, the exact skills hiring teams test, and a practical step-by-step roadmap.",
    mentorSlug: "rajatyadav",
    mentorName: "Rajat Yadav",
    mentorRole: "Gen AI Lead Scientist @ MakeMyTrip (redBus)",
    scheduleLabel: "Upcoming Sunday at 8:00 PM IST",
    durationLabel: "90 Minutes Live · Zoom",
    maxSeats: 120,
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("Working Professional");
  const [seatsRemaining, setSeatsRemaining] = useState<number>(118);
  const [enrolled, setEnrolled] = useState<{ roomCode: string; id: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/workshop/enroll")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.workshop) setWorkshop(d.workshop);
        if (d?.seatsRemaining !== undefined) setSeatsRemaining(d.seatsRemaining);
      })
      .catch(() => {});
  }, []);

  const enroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await fetch("/api/workshop/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, role, workshopSlug: workshop.slug }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErrorMsg(data.error || "Could not reserve seat");
      return;
    }
    if (data.seatsRemaining !== undefined) setSeatsRemaining(data.seatsRemaining);
    setEnrolled(data.enrollment);
  };

  return (
    <div className="pt-24 pb-20 bg-white min-h-screen">
      <section className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-[1.15fr_400px] gap-10 items-start">
        <div>
          <div className="flex flex-wrap gap-2 mb-5">
            <span className="tag-brand">Live Workshop</span>
            <span className="tag-purple">English + Hindi</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
              <Users className="w-3.5 h-3.5" />
              {seatsRemaining} / {workshop.maxSeats} Seats Remaining
            </span>
          </div>
          <h1 className="font-manrope text-3xl sm:text-5xl font-black text-slate-950 tracking-tight mb-5">
            {workshop.title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed mb-6">{workshop.subtitle}</p>

          <div className="flex flex-wrap gap-5 text-sm font-semibold text-slate-800 mb-10">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-600" />
              {workshop.scheduleLabel}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              {workshop.durationLabel}
            </span>
            <span className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-600" />
              Interactive Live Session · Free
            </span>
          </div>

          <h2 className="text-xl font-black text-slate-950 mb-4">Why Join This Workshop?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
            {[
              [
                "Pick the Right AI Role",
                "Understand AI, ML, Data Science and GenAI roles and which one fits your background.",
              ],
              [
                "Know Exactly What to Learn",
                "The skills hiring teams look for, and the ones you can safely skip at the start.",
              ],
              [
                "Follow a Clear Roadmap",
                "A step-by-step plan for freshers, working professionals and career switchers.",
              ],
              [
                "See How a Mentor Helps",
                "How 1:1 guidance, project reviews and mock interviews shorten your switch.",
              ],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-2xl border border-slate-200 p-5 bg-slate-50/70">
                <h3 className="font-bold text-slate-900 text-sm mb-1.5">{title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-800 p-6 bg-[#090D16] text-white mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2">
              Meet Your Mentor
            </p>
            <h3 className="text-xl font-black mb-1">{workshop.mentorName}</h3>
            <p className="text-sm text-white/70 mb-3">{workshop.mentorRole}</p>
            <Link
              href={`/mentor/${workshop.mentorSlug}`}
              className="text-xs font-bold text-indigo-300 hover:underline"
            >
              View full mentor profile →
            </Link>
          </div>

          <div className="rounded-2xl border border-red-100 bg-red-50/40 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-500" />
              Who this workshop is NOT for
            </h2>
            <ul className="text-xs text-slate-600 space-y-2 list-disc pl-5">
              <li>People looking for a shortcut without building real projects.</li>
              <li>Anyone expecting a passive recorded course instead of an interactive roadmap.</li>
            </ul>
          </div>
        </div>

        <aside className="bg-white rounded-3xl border border-slate-200 p-6 shadow-lg sticky top-24">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 mb-2">
            <Sparkles className="w-4 h-4" />
            Free Registration · {seatsRemaining} Left
          </div>
          <h2 className="text-xl font-black text-slate-950 mb-1">Reserve Your Seat</h2>
          <p className="text-xs text-slate-500 mb-5">Get the live joining link &amp; AI roadmap PDF</p>

          {errorMsg && (
            <div className="mb-3 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          {enrolled ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="font-bold text-sm text-emerald-900">Seat Reserved!</p>
              <p className="text-xs text-emerald-700">
                Room Code: <span className="font-mono font-bold">{enrolled.roomCode}</span>
              </p>
              <p className="text-xs text-emerald-700">
                Saved to TheFutureMinds.ai. Check{" "}
                <Link href="/dashboard" className="underline font-semibold">
                  Dashboard
                </Link>
                .
              </p>
            </div>
          ) : (
            <form onSubmit={enroll} className="space-y-3.5">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <input
                type="tel"
                placeholder="Phone / WhatsApp (Optional)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              >
                <option>Student / Fresher</option>
                <option>Working Professional</option>
                <option>Career Switcher</option>
              </select>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 text-sm transition-colors"
              >
                Register for Free
              </button>
            </form>
          )}
        </aside>
      </section>
    </div>
  );
}
