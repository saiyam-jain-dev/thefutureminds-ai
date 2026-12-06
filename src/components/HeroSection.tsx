"use client";

import { ArrowRight, CheckCircle, Sparkles, Star, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { HERO_PHRASES } from "@/data/site";

interface HeroMentorItem {
  slug: string;
  name: string;
  role: string;
  company: string;
  img: string;
}

function TypewriterText() {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState<"in" | "hold" | "out">("in");

  useEffect(() => {
    const target = HERO_PHRASES[idx];
    if (phase === "in") {
      if (text.length >= target.length) {
        setPhase("hold");
        return;
      }
      const timer = setTimeout(() => setText(target.slice(0, text.length + 1)), 42);
      return () => clearTimeout(timer);
    }
    if (phase === "hold") {
      const timer = setTimeout(() => setPhase("out"), 2800);
      return () => clearTimeout(timer);
    }
    if (text.length === 0) {
      setIdx((i) => (i + 1) % HERO_PHRASES.length);
      setPhase("in");
      return;
    }
    const timer = setTimeout(() => setText((t) => t.slice(0, -1)), 18);
    return () => clearTimeout(timer);
  }, [text, phase, idx]);

  return (
    <>
      {text}
      <span className="inline-block w-[3px] h-[0.85em] bg-indigo-600 ml-1 align-middle animate-pulse rounded-sm" />
    </>
  );
}

export function HeroSection({ initialMentors }: { initialMentors: HeroMentorItem[] }) {
  const [mentorCount, setMentorCount] = useState<number>(129);
  const [mentors, setMentors] = useState<HeroMentorItem[]>(initialMentors);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.mentorCount) setMentorCount(d.mentorCount);
      })
      .catch(() => {});

    fetch("/api/mentors?limit=3")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.profiles?.length) {
          setMentors(
            d.profiles.slice(0, 3).map((p: { slug: string; headline: string; image: string | null; user: { name: string; image: string | null } }) => {
              const h = p.headline || "";
              const at = h.lastIndexOf(" @ ");
              return {
                slug: p.slug,
                name: p.user?.name || "Mentor",
                role: at > 0 ? h.slice(0, at) : h || "Mentor",
                company: at > 0 ? h.slice(at + 3) : "",
                img: p.image || p.user?.image || "",
              };
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  const leadMentor = mentors[0];
  const secondaryMentors = mentors.slice(1, 3);

  return (
    <section
      className="relative overflow-hidden"
      style={{
        minHeight: "94vh",
        display: "flex",
        alignItems: "center",
        background: "linear-gradient(155deg,#F8FAFF 0%,#FFFFFF 50%,#EFF6FF 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 mesh-grid-light opacity-70" />
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(ellipse 80% 55% at 60% -10%,rgba(79,70,229,0.13),transparent)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: "radial-gradient(ellipse 45% 40% at 5% 85%,rgba(6,182,212,0.11),transparent)",
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-10 pt-24 pb-16">
        <div className="grid sm:grid-cols-[1fr_280px] md:grid-cols-[1fr_390px] lg:grid-cols-[1fr_450px] gap-12 xl:gap-20 items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 mb-7">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full shadow-xs">
                thefutureminds.ai
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
              </span>
              <span className="inline-flex items-center gap-2 text-[11px] font-semibold bg-white border border-slate-200 px-3 py-1 rounded-full shadow-xs">
                <span className="relative text-slate-400">
                  Generic Courses
                  <span className="absolute left-0 right-0 top-1/2 h-[1.5px] bg-indigo-500 -rotate-6" />
                </span>
                <span className="text-indigo-600 font-bold">→</span>
                <span className="bg-slate-950 text-white font-bold px-2.5 py-0.5 rounded-full">
                  1:1 Mentorship · 3x faster
                </span>
              </span>
            </div>

            <h1 className="font-manrope text-sm sm:text-base font-extrabold text-indigo-600 uppercase tracking-wider mb-3">
              1:1 AI &amp; Tech Mentorship Network
            </h1>

            <p
              className="font-manrope font-black text-slate-950 mb-5 min-h-[2.4em]"
              style={{
                fontSize: "clamp(1.75rem,5vw,3.15rem)",
                lineHeight: 1.12,
                letterSpacing: "-0.03em",
                overflowWrap: "break-word",
              }}
            >
              Your mentor helps you
              <br />
              <span className="text-gradient-brand">
                <TypewriterText />
              </span>
            </p>

            <p className="text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed mb-9 max-w-full sm:max-w-[540px]">
              Book 1-on-1 strategy calls with{" "}
              <span className="text-slate-900 font-semibold">
                AI Engineers, Data Scientists, Product Managers &amp; Fullstack Developers
              </span>{" "}
              from leading product companies. Trial at{" "}
              <span className="font-bold text-indigo-600">₹99</span>.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 mb-10 sm:mb-12">
              <a
                href="#browse"
                className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold px-8 py-3.5 rounded-xl text-[0.9375rem] shadow-[0_10px_28px_rgba(79,70,229,0.38)] hover:-translate-y-0.5 transition-all duration-200"
              >
                <Sparkles className="w-4 h-4" />
                Book trial @ ₹99/-
              </a>
              <Link
                href="/mentors"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-semibold px-6 py-3.5 rounded-xl text-[0.9375rem] shadow-xs transition-all duration-200"
              >
                Browse all mentors
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="pt-6 border-t border-slate-200/80 grid grid-cols-3 gap-6 max-w-md">
              <div>
                <p className="text-2xl sm:text-3xl font-black text-indigo-600 tracking-tight">
                  {mentorCount}+
                </p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">Verified mentors</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  500+
                </p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">Sessions done</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-black text-cyan-600 tracking-tight flex items-center gap-1">
                  4.8
                  <Star className="w-5 h-5 fill-amber-400 text-amber-500 animate-star-pulse" />
                </p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5">Average rating</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3.5 relative mt-6 md:mt-0 min-w-0">
            {leadMentor && (
              <div className="relative rounded-3xl bg-[#0B0F19] text-white p-5 shadow-[0_24px_56px_-16px_rgba(15,23,42,0.38)] border border-slate-800">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Featured Mentor
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    TheFutureMinds.ai
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  {leadMentor.img ? (
                    <img
                      src={leadMentor.img}
                      alt={leadMentor.name}
                      className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-500/40 flex-none"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-lg font-black flex-none">
                      {leadMentor.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-base text-white flex items-center gap-1.5 truncate">
                      {leadMentor.name}
                      <CheckCircle className="w-3.5 h-3.5 text-cyan-400 flex-none" />
                    </p>
                    <p className="text-xs text-slate-300 truncate mt-0.5">
                      {leadMentor.role}
                      {leadMentor.company ? ` @ ${leadMentor.company}` : ""}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[11px] font-bold text-indigo-300 bg-indigo-500/15 border border-indigo-400/25 px-2.5 py-0.5 rounded-lg">
                        ₹99 Trial Session
                      </span>
                      <Link
                        href={`/${leadMentor.slug}/book/trial`}
                        className="text-[11px] font-bold bg-white text-slate-950 hover:bg-cyan-300 px-3 py-0.5 rounded-lg transition-colors"
                      >
                        Book →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {secondaryMentors.map((m) => (
                <div
                  key={m.slug}
                  className="group rounded-2xl border border-slate-200/80 p-3.5 bg-white/95 backdrop-blur-sm shadow-sm hover:shadow-md hover:border-indigo-300 transition-all duration-200 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    {m.img ? (
                      <img
                        src={m.img}
                        alt={m.name}
                        className="w-11 h-11 rounded-xl object-cover flex-none"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-black flex-none">
                        {m.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate flex items-center gap-1">
                        {m.name}
                        <CheckCircle className="w-3 h-3 text-indigo-600 flex-none" />
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{m.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-indigo-600">₹99 Trial</span>
                    <Link
                      href={`/mentor/${m.slug}`}
                      className="text-[11px] font-bold text-slate-800 hover:text-indigo-600"
                    >
                      Profile →
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 relative">
              <div
                className="absolute -right-6 -top-5 bg-white rounded-xl border border-slate-200 px-3 py-2 hidden lg:flex items-center gap-2 shadow-lg animate-float"
              >
                <div className="w-7 h-7 bg-indigo-50 rounded-lg flex items-center justify-center flex-none">
                  <Users className="w-3.5 h-3.5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Live now</p>
                  <p className="text-[11px] font-bold text-slate-900">1:1 Mentorship</p>
                </div>
              </div>

              <div className="flex items-center gap-0.5 mb-2.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
                <span className="text-[10px] text-slate-400 ml-1.5 font-medium">
                  Verified learner outcome
                </span>
              </div>
              <p className="text-[0.8125rem] text-slate-600 leading-relaxed mb-3">
                “I spent 8 months on passive courses with no direction. Four weeks of 1:1
                mentorship gave me a structured roadmap, mock interviews, and my SWE offer.”
              </p>
              <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-[11px] font-black">
                    R
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Rahul Mehta</p>
                    <p className="text-[10px] text-slate-400">SWE @ Razorpay</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <TrendingUp className="w-3 h-3" />
                  Placed in 5 wks
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
