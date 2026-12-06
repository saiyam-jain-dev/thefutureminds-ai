"use client";

import { CheckCircle2, CircleDollarSign, Clock, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function BecomeAMentorPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [company, setCompany] = useState("");
  const [yearsExp, setYearsExp] = useState("5-8");
  const [specialties, setSpecialties] = useState("System Design, AI/ML, Mock Interviews");
  const [appId, setAppId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await fetch("/api/mentors/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        company,
        roleTitle: company,
        yearsExp,
        specialties,
        linkedin,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErrorMsg(data.error || "Could not submit application");
      return;
    }
    setAppId(data.application?.id || "SUBMITTED");
  };

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-[1.1fr_420px] gap-10 items-start">
        <div>
          <span className="tag-brand inline-block mb-4">For Industry Leaders</span>
          <h1 className="font-manrope text-3xl sm:text-5xl font-black text-slate-950 tracking-tight mb-4">
            Mentor future tech leaders on TheFutureMinds.ai
          </h1>
          <p className="text-slate-600 text-base leading-relaxed mb-8">
            Connect 1:1 with mentees, build your personal brand, host mock interviews, and share
            your industry playbook while earning flexibly.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              [CircleDollarSign, "Set Your Pricing", "Control trial & monthly mentorship pricing"],
              [Clock, "Flexible Schedule", "Pick weekly slots that match your work calendar"],
              [Users, "Curated Mentees", "Guide serious students and working professionals"],
            ].map(([Icon, title, desc]) => {
              const IconComp = Icon as typeof Clock;
              return (
                <div key={title as string} className="bg-white rounded-2xl border border-slate-200 p-4">
                  <IconComp className="w-5 h-5 text-indigo-600 mb-2" />
                  <h2 className="font-bold text-sm text-slate-900 mb-1">{title as string}</h2>
                  <p className="text-xs text-slate-500">{desc as string}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950 mb-1">Apply to Mentor</h2>
          <p className="text-xs text-slate-500 mb-5">Our onboarding team reviews profiles within 48h</p>

          {errorMsg && (
            <div className="mb-3 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          {appId ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="font-bold text-sm text-emerald-900">Application Received!</p>
              <p className="text-xs font-mono text-emerald-800">ID: {appId}</p>
              <p className="text-xs text-emerald-700">
                Status: UNDER_REVIEW · Check{" "}
                <Link href="/dashboard" className="underline font-semibold">
                  Dashboard
                </Link>
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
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
                placeholder="Work or Personal Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <input
                type="text"
                required
                placeholder="Current Role & Company (e.g. Staff SWE @ Google)"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={yearsExp}
                  onChange={(e) => setYearsExp(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold outline-none focus:border-indigo-600"
                >
                  <option value="2-4">2-4 yrs exp</option>
                  <option value="5-8">5-8 yrs exp</option>
                  <option value="8+">8+ yrs exp</option>
                </select>
                <input
                  type="text"
                  placeholder="Top Specialties"
                  value={specialties}
                  onChange={(e) => setSpecialties(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-indigo-600"
                />
              </div>
              <input
                type="url"
                required
                placeholder="LinkedIn Profile URL"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-600"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 text-sm transition-colors"
              >
                Submit Application
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
