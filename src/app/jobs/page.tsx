"use client";

import { ArrowUpRight, Bookmark, Check, GraduationCap, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface CompanyItem {
  name: string;
  careersUrl: string;
  focus: string;
  type: string;
  tracks: string[];
  internship?: {
    url: string;
    tracks: string[];
    eligibility: string;
  };
}

export default function JobsPage() {
  const [portals, setPortals] = useState<CompanyItem[]>([]);
  const [tracksList, setTracksList] = useState<string[]>([]);
  const [typesList, setTypesList] = useState<string[]>([]);
  const [fieldsList, setFieldsList] = useState<string[]>([]);

  const [search, setSearch] = useState("");
  const [fresherOnly, setFresherOnly] = useState(false);
  const [track, setTrack] = useState("All careers");
  const [companyType, setCompanyType] = useState("All companies");
  const [aiField, setAiField] = useState("All AI fields");
  const [sortOrder, setSortOrder] = useState<"az" | "za">("az");
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [cacheTag, setCacheTag] = useState<string>("LIVE");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/jobs/save")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.saved) setSaved(d.saved);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({
          search,
          fresherOnly: String(fresherOnly),
          track,
          type: companyType,
          field: aiField,
          sort: sortOrder,
          savedOnly: "false",
        });
        const res = await fetch(`/api/jobs?${params.toString()}`, { signal: controller.signal });
        if (res.ok && active) {
          setCacheTag(res.headers.get("X-Cache") || "LIVE");
          const data = await res.json();
          const allMatched = (data.portals || []) as CompanyItem[];
          if (data.tracks) setTracksList(data.tracks);
          if (data.types) setTypesList(data.types);
          if (data.fields) setFieldsList(data.fields);

          if (!savedOnly) {
            setPortals(allMatched);
          } else {
            const savedSet = new Set([...(data.savedCompanies || []), ...saved]);
            setPortals(allMatched.filter((c) => savedSet.has(c.name)));
          }
        }
      } catch {
      } finally {
        if (active) setLoading(false);
      }
    }, 90);

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, fresherOnly, track, companyType, aiField, sortOrder, savedOnly, saved]);

  const toggleSave = async (name: string) => {
    const optimistic = saved.includes(name) ? saved.filter((x) => x !== name) : [...saved, name];
    setSaved(optimistic);
    try {
      const res = await fetch("/api/jobs/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName: name }),
      });
      const data = await res.json();
      if (res.ok && data.saved) setSaved(data.saved);
    } catch {}
  };

  return (
    <div className="pt-24 pb-20 bg-[#F4F7FB] min-h-screen">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 mb-2">
            TheFutureMinds.ai · SQLite Careers DB · Cache: {cacheTag}
          </p>
          <h1 className="font-manrope text-3xl sm:text-5xl font-black text-slate-950 tracking-tight mb-3">
            Find your next career opportunity
          </h1>
          <p className="text-sm sm:text-base text-slate-500 max-w-2xl mb-6">
            Verified AI engineering, data analytics and internship portals managed dynamically from
            our database.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/mentors/ai-ml"
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 text-sm transition-colors"
            >
              Book a mentor session
            </Link>
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              <Check className="w-4 h-4 text-cyan-600" />
              Saved companies sync across your account &amp; Dashboard.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-8 items-start">
          <aside className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 lg:sticky lg:top-24">
            <h2 className="text-sm font-bold text-slate-950">Filters</h2>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={fresherOnly}
                onChange={(e) => setFresherOnly(e.target.checked)}
                className="accent-indigo-600 rounded"
              />
              Fresher internships only
            </label>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Career track
              </p>
              <div className="space-y-1.5">
                {["All careers", ...tracksList].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTrack(t)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      track === t ? "bg-indigo-50 text-indigo-600" : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Company type
              </p>
              <div className="space-y-1.5">
                {["All companies", ...typesList].map((t) => (
                  <button
                    key={t}
                    onClick={() => setCompanyType(t)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      companyType === t
                        ? "bg-indigo-50 text-indigo-600"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                AI field
              </p>
              <div className="space-y-1.5">
                {["All AI fields", ...fieldsList].map((f) => (
                  <button
                    key={f}
                    onClick={() => setAiField(f)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      aiField === f ? "bg-indigo-50 text-indigo-600" : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search companies or career fields..."
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as "az" | "za")}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
                >
                  <option value="az">Name: A to Z</option>
                  <option value="za">Name: Z to A</option>
                </select>
                <button
                  onClick={() => setSavedOnly(!savedOnly)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    savedOnly
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  Saved companies ({saved.length})
                </button>
              </div>
            </div>

            <p className="text-xs font-semibold text-slate-500 mb-4">
              {loading ? "Loading dynamic company index..." : `${portals.length} matching companies`}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portals.map((company) => {
                const isSaved = saved.includes(company.name);
                return (
                  <div
                    key={company.name}
                    className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-all"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white font-black text-xs flex items-center justify-center flex-none">
                            {company.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-bold text-slate-950 text-sm">{company.name}</h3>
                            <p className="text-[11px] text-slate-500">{company.type}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleSave(company.name)}
                          aria-label="Save company"
                          className={`p-1.5 rounded-lg border transition-colors ${
                            isSaved
                              ? "border-indigo-600 text-indigo-600 bg-indigo-50"
                              : "border-slate-200 text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 mt-3">
                        <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded">
                          {company.focus}
                        </span>
                        {company.tracks.map((tr) => (
                          <span
                            key={tr}
                            className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded"
                          >
                            {tr}
                          </span>
                        ))}
                      </div>

                      {company.internship && company.internship.eligibility && (
                        <p className="mt-3 text-[11px] text-teal-700 bg-teal-50 border border-teal-100 rounded-lg p-2 flex items-start gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5 mt-0.5 flex-none" />
                          <span>{company.internship.eligibility}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                      <a
                        href={company.careersUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-indigo-600"
                      >
                        View career portal
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                      <Link
                        href="/mentors/ai-ml"
                        className="text-[11px] font-semibold text-indigo-600 hover:underline"
                      >
                        Get advice from a mentor →
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
