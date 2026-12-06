"use client";

import { CheckCircle, Search, SlidersHorizontal, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MENTOR_DOMAINS, domainSlug } from "@/data/site";
import { BrowseMentorCard } from "./BrowseMentorsSection";

interface MatchResult {
  slug: string;
  name: string;
  headline: string;
  image: string;
  yearsExp: string;
  trialPrice: number;
  monthlyPrice: number;
  rating: number;
  matchPercent: number;
  reasons: string[];
  tools: string[];
}

interface RoadmapWeek {
  week: string;
  focus: string;
  tasks: string[];
}

export function MentorsDirectoryClient({
  mentors,
  initialDomain,
}: {
  mentors: BrowseMentorCard[];
  initialDomain?: string;
}) {
  const [search, setSearch] = useState("");
  const [selectedDomain, setSelectedDomain] = useState(initialDomain || "All");
  const [sortBy, setSortBy] = useState("relevance");
  const [minExp, setMinExp] = useState(0);
  const [list, setList] = useState<BrowseMentorCard[]>(mentors);
  const [cacheHeader, setCacheHeader] = useState<string>("SSR");

  // AI Matchmaker state
  const [showMatchmaker, setShowMatchmaker] = useState(false);
  const [targetRole, setTargetRole] = useState("GenAI / ML Engineer");
  const [skills, setSkills] = useState("Python, LLM, RAG, FastAPI, SQL");
  const [expLevel, setExpLevel] = useState<"fresher" | "mid" | "senior">("mid");
  const [maxBudget, setMaxBudget] = useState(5000);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matches, setMatches] = useState<MatchResult[] | null>(null);
  const [roadmap, setRoadmap] = useState<RoadmapWeek[]>([]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          limit: "200",
          sort: sortBy,
          minExp: String(minExp),
        });
        if (search.trim()) params.set("search", search.trim());
        if (selectedDomain && selectedDomain !== "All") {
          params.set("tag", selectedDomain.split("/")[0].trim());
        }
        const res = await fetch(`/api/mentors?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok && active) {
          setCacheHeader(res.headers.get("X-Cache") || "LIVE");
          const data = await res.json();
          const mapped: BrowseMentorCard[] = (data.profiles || []).map(
            (p: {
              slug: string;
              headline: string;
              image: string | null;
              tags: string;
              rating?: number;
              user: { name: string; image: string | null };
            }) => {
              const h = p.headline || "";
              const at = h.lastIndexOf(" @ ");
              let parsedTags: string[] = ["Mentorship"];
              try {
                const t = JSON.parse(p.tags || "[]");
                if (Array.isArray(t) && t.length) parsedTags = t;
              } catch {}
              return {
                slug: p.slug,
                name: p.user?.name || "Mentor",
                role: at > 0 ? h.slice(0, at) : h || "Mentor",
                company: at > 0 ? h.slice(at + 3) : "",
                img: p.image || p.user?.image || "",
                rating: p.rating ?? 4.8,
                niches: parsedTags,
                trialPrice: 99,
              };
            }
          );
          setList(mapped);
        }
      } catch {}
    }, 120);

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, selectedDomain, sortBy, minExp]);

  const runMatchmaker = async (e: React.FormEvent) => {
    e.preventDefault();
    setMatchLoading(true);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetRole,
          skills,
          experienceLevel: expLevel,
          maxBudget,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setMatches(data.matches || []);
        setRoadmap(data.roadmap || []);
      }
    } finally {
      setMatchLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="tag-brand inline-block mb-3">
              {list.length} Verified Mentors · BM25 Cache: {cacheHeader}
            </span>
            <h1 className="font-manrope text-3xl sm:text-5xl font-black text-slate-950 tracking-tight mb-3">
              {initialDomain ? `${initialDomain} Mentors` : "Find the Right Career Mentor"}
            </h1>
            <p className="text-slate-500 max-w-2xl text-sm sm:text-base">
              Book 1:1 sessions starting at ₹99 with practitioners working at leading product
              companies, MNCs, and AI startups.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMatchmaker((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white font-bold px-5 py-3 text-sm shadow-md hover:opacity-95 transition-opacity self-start"
          >
            <Sparkles className="w-4 h-4" />
            {showMatchmaker ? "Hide AI Matchmaker" : "AI Mentor Matchmaker + Roadmap"}
          </button>
        </div>

        {showMatchmaker && (
          <div className="mb-10 rounded-3xl bg-[#090D16] text-white border border-slate-800 p-6 sm:p-8 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  TF-IDF Cosine Similarity + Utility Engine
                </p>
                <h2 className="font-manrope text-2xl font-black mt-1">
                  Find Your Top 6 Mentors &amp; 4-Week Prep Plan
                </h2>
              </div>
            </div>

            <form onSubmit={runMatchmaker} className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Target Role
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Your Skills / Focus
                </label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                  Experience Level
                </label>
                <select
                  value={expLevel}
                  onChange={(e) => setExpLevel(e.target.value as "fresher" | "mid" | "senior")}
                  className="w-full rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                >
                  <option value="fresher">Fresher / Student</option>
                  <option value="mid">Mid-Level (2-5 yrs)</option>
                  <option value="senior">Senior / Staff (5+ yrs)</option>
                </select>
              </div>
              <div className="flex flex-col justify-end">
                <button
                  type="submit"
                  disabled={matchLoading}
                  className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-bold py-2.5 text-sm hover:opacity-95"
                >
                  {matchLoading ? "Computing Cosine Vectors..." : "Compute Matches"}
                </button>
              </div>
            </form>

            {matches && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {matches.map((m) => (
                    <div
                      key={m.slug}
                      className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-bold text-white truncate">{m.name}</span>
                          <span className="text-[11px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-lg flex-none">
                            {m.matchPercent}% Match
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 line-clamp-1">{m.headline}</p>
                        <ul className="mt-2 space-y-1">
                          {m.reasons.map((r) => (
                            <li key={r} className="text-[11px] text-cyan-300">
                              · {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Link
                        href={`/${m.slug}/book/trial`}
                        className="block text-center rounded-xl bg-white text-slate-950 font-bold py-2 text-xs hover:bg-cyan-300 transition-colors"
                      >
                        Book ₹99 Trial →
                      </Link>
                    </div>
                  ))}
                </div>

                {roadmap.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-white/10">
                    {roadmap.map((w) => (
                      <div key={w.week} className="rounded-xl bg-white/[0.03] border border-white/10 p-3.5">
                        <p className="text-[11px] font-bold text-indigo-300 uppercase">{w.week}</p>
                        <p className="text-xs font-bold text-white mt-0.5 mb-2">{w.focus}</p>
                        {w.tasks.map((t) => (
                          <p key={t} className="text-[11px] text-slate-400 mt-1">
                            • {t}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by mentor name, skill, role, or company..."
                className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
            </div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-400 hidden sm:block" />
              <select
                value={minExp}
                onChange={(e) => setMinExp(Number(e.target.value))}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value={0}>Any Experience</option>
                <option value={3}>3+ yrs Experience</option>
                <option value={5}>5+ yrs Experience</option>
                <option value={8}>8+ yrs Experience</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none"
              >
                <option value="relevance">Sort: Best Match</option>
                <option value="rating">Highest Rated</option>
                <option value="experience">Most Experienced</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedDomain("All")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                selectedDomain === "All"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
              }`}
            >
              All ({mentors.length})
            </button>
            {MENTOR_DOMAINS.slice(0, 14).map((domain) => (
              <Link
                key={domain}
                href={`/mentors/${domainSlug(domain)}`}
                onClick={(e) => {
                  if (!initialDomain) {
                    e.preventDefault();
                    setSelectedDomain(domain);
                  }
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  selectedDomain === domain
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
                }`}
              >
                {domain}
              </Link>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((m) => (
            <div
              key={m.slug}
              className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="flex gap-4">
                {m.img ? (
                  <img
                    src={m.img}
                    alt={m.name}
                    className="w-20 h-20 rounded-xl object-cover flex-none bg-slate-100"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-black flex items-center justify-center text-lg flex-none">
                    {m.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/mentor/${m.slug}`}
                      className="font-bold text-slate-950 hover:text-indigo-600 truncate flex items-center gap-1"
                    >
                      {m.name}
                      <CheckCircle className="w-3.5 h-3.5 text-indigo-600 flex-none" />
                    </Link>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {m.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-indigo-600 mt-1 truncate">{m.role}</p>
                  {m.company && <p className="text-xs text-slate-500 truncate">{m.company}</p>}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {m.niches.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <Link
                  href={`/mentor/${m.slug}`}
                  className="flex-1 text-center border border-slate-200 text-slate-700 font-semibold text-xs py-2 rounded-xl hover:bg-slate-50"
                >
                  View Profile
                </Link>
                <Link
                  href={`/${m.slug}/book/trial`}
                  className="flex-1 text-center bg-slate-950 hover:bg-indigo-600 text-white font-semibold text-xs py-2 rounded-xl transition-colors"
                >
                  Book Trial · ₹99/-
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
