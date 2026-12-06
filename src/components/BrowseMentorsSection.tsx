"use client";

import { ArrowRight, CheckCircle, ChevronLeft, ChevronRight, Search, Sparkles, Star, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BROWSE_CATEGORIES } from "@/data/site";

export interface BrowseMentorCard {
  slug: string;
  name: string;
  role: string;
  company: string;
  img: string;
  rating: number;
  niches: string[];
  trialPrice: number;
  reviewCount?: number;
}

const CATEGORY_TO_TAG: Record<string, string> = {
  All: "all",
  Product: "product",
  Engineering: "engineering",
  "AI/ML": "ai",
  "Data Analyst": "data analyst",
  "Product Analyst": "analyst",
  DevOps: "devops",
  Data: "data",
  "Gen-AI Developer": "gen-ai",
};

function companyDomain(company: string): string | null {
  const c = company.toLowerCase();
  if (c.includes("google")) return "google.com";
  if (c.includes("flipkart")) return "flipkart.com";
  if (c.includes("amazon")) return "amazon.com";
  if (c.includes("microsoft")) return "microsoft.com";
  if (c.includes("deloitte")) return "deloitte.com";
  if (c.includes("kpmg")) return "kpmg.com";
  if (c.includes("meta")) return "meta.com";
  if (c.includes("walmart")) return "walmart.com";
  if (c.includes("razorpay")) return "razorpay.com";
  if (c.includes("makemytrip") || c.includes("redbus")) return "makemytrip.com";
  return null;
}

export function BrowseMentorsSection({ mentors }: { mentors: BrowseMentorCard[] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("relevance");
  const [page, setPage] = useState(0);
  const [liveList, setLiveList] = useState<BrowseMentorCard[]>(mentors);
  const [searching, setSearching] = useState(false);
  const [questionMentor, setQuestionMentor] = useState<BrowseMentorCard | null>(null);
  const [qName, setQName] = useState("");
  const [qEmail, setQEmail] = useState("");
  const [qMessage, setQMessage] = useState("");
  const [qTicketId, setQTicketId] = useState<string | null>(null);
  const [qError, setQError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const tag = CATEGORY_TO_TAG[selectedCategory] || "all";
        const params = new URLSearchParams({
          limit: "200",
          sort: sortBy,
          tag,
        });
        if (searchQuery.trim()) params.set("search", searchQuery.trim());

        const res = await fetch(`/api/mentors?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok && active) {
          const data = await res.json();
          const mapped: BrowseMentorCard[] = (data.profiles || []).map(
            (p: {
              slug: string;
              headline: string;
              image: string | null;
              tags: string;
              rating?: number;
              reviewCount?: number;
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
                reviewCount: p.reviewCount,
                niches: parsedTags,
                trialPrice: 99,
              };
            }
          );
          setLiveList(mapped);
        }
      } catch {
      } finally {
        if (active) setSearching(false);
      }
    }, 140);

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, selectedCategory, sortBy]);

  const totalPages = Math.max(1, Math.ceil(liveList.length / 6));
  const current = liveList.slice(page * 6, (page + 1) * 6);

  const selectCategory = (cat: string) => {
    setSelectedCategory(cat);
    setPage(0);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    setPage(0);
  };

  const sendQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionMentor) return;
    setQError(null);
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: qName,
        email: qEmail,
        topic: `Question for ${questionMentor.name}`,
        message: qMessage,
        mentorSlug: questionMentor.slug,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setQError(data.error || "Could not send question");
      return;
    }
    setQTicketId(data.ticket?.id || "SENT");
  };

  return (
    <section
      id="browse"
      className="py-14 sm:py-20 relative overflow-hidden"
      style={{
        background: "linear-gradient(180deg,#F3F6FC 0%,#F8FAFC 45%,#EFF3FB 100%)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: "radial-gradient(#4F46E5 1px,transparent 1px)",
          backgroundSize: "30px 30px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="tag-brand mb-4 inline-block">
            BM25 + Fuzzy Search · {liveList.length} Mentors
          </span>
          <h2
            className="font-manrope font-black text-slate-950 tracking-tight mb-4"
            style={{ fontSize: "clamp(1.875rem,4vw,3rem)", letterSpacing: "-0.035em", lineHeight: 1.1 }}
          >
            Find your perfect<span className="text-gradient-brand"> mentor</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-500 max-w-xl mx-auto leading-relaxed">
            Typo-tolerant search across roles, stacks &amp; companies · book ₹99 trial · UPI / Cards / NetBanking
          </p>
        </div>

        <div className="max-w-2xl mx-auto mb-7 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search skills, names or companies (even with typos)..."
              className="w-full rounded-xl bg-white border border-slate-200 pl-11 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 shadow-xs outline-none focus:border-indigo-600 transition-colors"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(0);
            }}
            aria-label="Sort mentors"
            className="rounded-xl bg-white border border-slate-200 px-4 py-3 text-xs font-bold text-slate-700 outline-none focus:border-indigo-600"
          >
            <option value="relevance">Sort: Best Match</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="experience">Sort: Most Experienced</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {BROWSE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => selectCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-200 ${
                  active
                    ? "bg-indigo-600 text-white shadow-[0_4px_14px_rgba(79,70,229,0.32)]"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:text-indigo-600"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            aria-label="Previous mentors"
            className={`absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white border rounded-xl shadow-lg hidden sm:flex items-center justify-center transition-all ${
              page === 0
                ? "border-slate-100 opacity-30 cursor-not-allowed"
                : "border-slate-200 hover:bg-indigo-50 hover:border-indigo-400"
            }`}
          >
            <ChevronLeft className="w-5 h-5 text-slate-700" />
          </button>

          {current.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <p className="font-bold text-slate-900">
                {searching ? "Searching mentor index..." : "No mentors matched that filter."}
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                }}
                className="text-xs font-bold text-indigo-600 hover:underline"
              >
                Reset search &amp; filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {current.map((m) => {
                const domain = companyDomain(m.company);
                return (
                  <div
                    key={m.slug}
                    className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs hover:shadow-lg hover:border-indigo-300/70 transition-all duration-200 flex gap-3.5"
                  >
                    <Link href={`/mentor/${m.slug}`} className="flex-none">
                      {m.img ? (
                        <img
                          src={m.img}
                          alt={m.name}
                          className="w-24 h-28 rounded-xl object-cover bg-slate-100"
                        />
                      ) : (
                        <div className="w-24 h-28 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xl font-black">
                          {m.name
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                      )}
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/mentor/${m.slug}`}
                            className="font-bold text-slate-900 text-sm hover:text-indigo-600 truncate flex items-center gap-1"
                          >
                            {m.name}
                            <CheckCircle className="w-3 h-3 text-indigo-600 flex-none" />
                          </Link>
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-700 flex-none">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {m.rating.toFixed(1)}
                          </span>
                        </div>

                        <Link
                          href={`/mentor/${m.slug}`}
                          className="inline-block text-[11px] font-semibold text-slate-500 hover:text-indigo-600 mt-0.5"
                        >
                          View Profile →
                        </Link>

                        <p className="text-xs font-semibold text-indigo-600 truncate mt-1">{m.role}</p>

                        {m.company && (
                          <div className="flex items-center gap-1.5 mt-1">
                            {domain && (
                              <img
                                src={`https://cdn.brandfetch.io/${domain}/icon`}
                                alt=""
                                className="w-3.5 h-3.5 rounded flex-none"
                              />
                            )}
                            <span className="text-[11px] text-slate-600 font-medium truncate">
                              {m.company}
                            </span>
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1 mt-2">
                          {m.niches.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3">
                        <Link
                          href={`/${m.slug}/book/trial`}
                          className="block text-center w-full bg-slate-950 text-white font-semibold py-2 rounded-xl text-[11px] hover:bg-indigo-600 transition-colors duration-200 tracking-wide"
                        >
                          Book Trial · ₹{m.trialPrice}/-
                        </Link>
                        <button
                          onClick={() => {
                            setQuestionMentor(m);
                            setQTicketId(null);
                            setQError(null);
                            setQMessage("");
                          }}
                          className="mt-1.5 flex items-center justify-center gap-1.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors w-full text-[11px] font-semibold text-slate-600"
                        >
                          <span className="w-4 h-4 rounded-full bg-cyan-600 text-white inline-flex items-center justify-center text-[9px] font-bold">
                            ?
                          </span>
                          Ask a Question
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <button
            onClick={() => setPage((p) => (p + 1 < totalPages ? p + 1 : 0))}
            aria-label="Next mentors"
            className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-indigo-600 border border-indigo-500 rounded-xl shadow-lg hidden sm:flex items-center justify-center hover:bg-indigo-700 transition-all"
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-7 flex-wrap">
          {Array.from({ length: Math.min(totalPages, 22) }).map((_, i) => (
            <button
              key={i}
              aria-label={`Page ${i + 1}`}
              onClick={() => setPage(i)}
              className={`h-2 rounded-full transition-all ${
                page === i ? "w-6 bg-indigo-600" : "w-2 bg-slate-300 hover:bg-indigo-300"
              }`}
            />
          ))}
        </div>

        <div className="text-center mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/mentors"
            className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-800 hover:border-indigo-500 hover:text-indigo-600 transition-all shadow-xs"
          >
            Open Directory &amp; AI Matchmaker
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {questionMentor && (
        <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setQuestionMentor(null)}
              className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-bold text-slate-950">Ask {questionMentor.name}</h3>
            <p className="text-xs text-slate-500 mb-4">{questionMentor.role}</p>

            {qTicketId ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 space-y-2">
                <p className="font-bold">Ticket logged: {qTicketId}</p>
                <p className="text-xs">
                  Saved to mentor inbox on TheFutureMinds.ai. View status in{" "}
                  <Link href="/dashboard" className="underline font-bold">
                    Dashboard
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <form onSubmit={sendQuestion} className="space-y-3">
                {qError && (
                  <div className="rounded-xl bg-red-50 border border-red-200 p-2.5 text-xs text-red-700">
                    {qError}
                  </div>
                )}
                <input
                  type="text"
                  required
                  placeholder="Your name"
                  value={qName}
                  onChange={(e) => setQName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
                />
                <input
                  type="email"
                  required
                  placeholder="you@thefutureminds.ai"
                  value={qEmail}
                  onChange={(e) => setQEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="What do you want to ask before booking?"
                  value={qMessage}
                  onChange={(e) => setQMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 text-sm transition-colors"
                >
                  Send Question
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
