import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  CalendarCheck,
  Check,
  CircleDollarSign,
  Compass,
  GraduationCap,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Video,
  Zap,
} from "lucide-react";
import Link from "next/link";
import {
  BREAKTHROUGH_CHIPS,
  COMPANY_MARQUEE_LOGOS,
  FAQ_ITEMS,
  FEATURE_TICKER_ITEMS,
  HOW_IT_WORKS_STEPS,
  SUCCESS_STORIES,
  WHY_CARDS,
} from "@/data/site";

export function CompanyMarqueeSection() {
  const row1 = [...COMPANY_MARQUEE_LOGOS, ...COMPANY_MARQUEE_LOGOS];
  const row2 = [...COMPANY_MARQUEE_LOGOS.slice().reverse(), ...COMPANY_MARQUEE_LOGOS.slice().reverse()];

  return (
    <section className="bg-slate-50 border-y border-slate-200/70 py-14 overflow-hidden">
      <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-8">
        Mentors across top AI &amp; engineering teams
      </p>
      <div className="space-y-6 marquee-wrapper">
        <div className="flex w-max animate-marquee gap-12 items-center">
          {row1.map((c, idx) => (
            <div key={`r1-${idx}`} className="flex items-center gap-2.5 opacity-60 hover:opacity-100 transition-opacity">
              <img
                src={`https://cdn.brandfetch.io/${c.domain}/w/200/h/60/logo`}
                alt={`${c.name} logo`}
                className="h-7 w-auto object-contain grayscale hover:grayscale-0 transition-all"
              />
            </div>
          ))}
        </div>
        <div className="flex w-max animate-marquee-reverse gap-12 items-center">
          {row2.map((c, idx) => (
            <div key={`r2-${idx}`} className="flex items-center gap-2.5 opacity-60 hover:opacity-100 transition-opacity">
              <img
                src={`https://cdn.brandfetch.io/${c.domain}/w/200/h/60/logo`}
                alt={`${c.name} logo`}
                className="h-7 w-auto object-contain grayscale hover:grayscale-0 transition-all"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeatureTickerBanner() {
  const items = [...FEATURE_TICKER_ITEMS, ...FEATURE_TICKER_ITEMS, ...FEATURE_TICKER_ITEMS];
  return (
    <div className="bg-[#090D16] py-4 overflow-hidden border-y border-slate-800/80">
      <div className="flex w-max animate-marquee gap-8 items-center">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-8 text-slate-100 text-xs sm:text-sm font-semibold whitespace-nowrap">
            <span>{item}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ExplainerVideoSection() {
  return (
    <section className="bg-white px-5 py-16 sm:px-8 sm:py-20" aria-labelledby="brand-video-title">
      <div className="mx-auto max-w-5xl text-center">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
          <Layers className="h-4 w-4" />
          TheFutureMinds.ai Playbook
        </p>
        <h2
          id="brand-video-title"
          className="mt-3 font-manrope text-3xl font-black leading-tight text-slate-950 sm:text-4xl"
        >
          How <span className="text-gradient-brand">1:1 mentorship</span> works on TheFutureMinds.ai
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
          Structured career sprints paired with vetted mentors, live code &amp; resume feedback,
          and clear weekly execution milestones.
        </p>

        <div className="mx-auto mt-9 max-w-4xl rounded-3xl border border-slate-800 bg-[#0B0F19] p-6 sm:p-8 text-left text-white shadow-[0_30px_80px_-30px_rgba(79,70,229,0.45)] relative overflow-hidden">
          <div className="grid-pattern-dark absolute inset-0 pointer-events-none opacity-60" />
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                step: "Step 01",
                title: "Diagnostic Call (30 min)",
                detail: "Pick an AI, SWE, Data, or PM mentor and audit your profile & target companies.",
                chip: "₹99 Trial · Instant Slot",
              },
              {
                step: "Step 02",
                title: "Custom Sprint Roadmap",
                detail: "Get weekly DSA, System Design, or AI portfolio milestones tailored to your role.",
                chip: "Async Review + Notes",
              },
              {
                step: "Step 03",
                title: "Mock Loops & Referrals",
                detail: "Practice real interview rounds, refine salary negotiation, and unlock referrals.",
                chip: "Paytm & Razorpay Secured",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                    {item.step}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1.5">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed mt-2">{item.detail}</p>
                </div>
                <span className="inline-block w-fit text-[10px] font-bold text-indigo-300 bg-indigo-500/15 border border-indigo-400/25 px-2.5 py-1 rounded-lg">
                  {item.chip}
                </span>
              </div>
            ))}
          </div>
          <div className="relative z-10 mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Instant confirmation · Verified checkout via UPI, Cards &amp; NetBanking
            </p>
            <a
              href="#browse"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2.5 text-xs font-bold text-white hover:opacity-95 transition-opacity"
            >
              Pick Your Mentor Now
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function JobsSpotlightSection() {
  return (
    <section className="bg-[#F4F7FB] px-5 py-16 sm:px-8 sm:py-20 border-y border-slate-200/70" aria-labelledby="jobs-spotlight-title">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-indigo-600">
            <BriefcaseBusiness className="h-4 w-4" />
            AI &amp; Data career portals
          </p>
          <h2
            id="jobs-spotlight-title"
            className="mt-5 font-manrope text-3xl font-black leading-tight tracking-tight text-slate-950"
          >
            116 companies.
            <br />
            <span className="text-gradient-brand">AI &amp; Data careers.</span>
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-500">
            Explore verified career portals from frontier AI labs, product startups, and global
            MNCs hiring engineers in India and remote hubs.
          </p>
          <Link
            href="/jobs"
            className="mt-7 inline-flex items-center gap-3 rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-600"
          >
            Explore career portals
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <p className="mt-4 flex items-start gap-1.5 text-xs leading-5 text-slate-500">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-600" />
            Free to browse on TheFutureMinds.ai. Direct employer portal links.
          </p>
        </div>

        <div className="flex flex-col justify-center gap-7 border-t border-slate-200 pt-7 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <div className="flex gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">AI Engineering &amp; Data Analyst</h3>
              <p className="mt-1.5 text-xs leading-6 text-slate-500">
                Curated company shortlists for LLM engineering, ML systems, and analytics roles.
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Preparation with perspective</h3>
              <p className="mt-1.5 text-xs leading-6 text-slate-500">
                Resume teardowns, mock interviews, and a focused weekly plan with a practicing mentor.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const icons = [Search, CalendarCheck, Video, TrendingUp];

  return (
    <section className="py-12 sm:py-20 bg-[#090D16] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        <div className="text-center mb-14">
          <span className="inline-block rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-300 mb-4">
            How it works
          </span>
          <h2
            className="font-manrope font-black text-white tracking-tight mb-4"
            style={{ fontSize: "clamp(1.875rem,4vw,3rem)", letterSpacing: "-0.035em", lineHeight: 1.1 }}
          >
            From stuck to <span className="text-gradient-brand">breakthrough</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto">
            Getting expert mentorship on TheFutureMinds.ai is fast, transparent, and outcome-driven.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HOW_IT_WORKS_STEPS.map((step, idx) => {
            const Icon = icons[idx];
            return (
              <div key={step.num} className="group relative">
                <div className="p-6 rounded-2xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.05] hover:border-indigo-400/30 hover:-translate-y-1.5 transition-all duration-300 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-5">
                    <span className={`text-xs font-bold uppercase tracking-wider ${step.accent}`}>
                      {step.phase}
                    </span>
                    <span className="text-4xl font-black text-white/[0.06] leading-none">
                      {step.num}
                    </span>
                  </div>
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${step.badgeGradient} flex items-center justify-center mb-5 shadow-xl`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-white text-[0.9375rem] mb-2">{step.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed flex-1">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-10">
          <a
            href="#browse"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold px-7 py-3.5 text-sm shadow-[0_8px_28px_rgba(79,70,229,0.4)] transition-all"
          >
            Start your journey
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function WhySection() {
  const iconMap: Record<string, typeof Video> = {
    video: Video,
    shield: ShieldCheck,
    zap: Zap,
    dollar: CircleDollarSign,
    star: Award,
    sparkles: Sparkles,
  };

  return (
    <section className="py-12 sm:py-20 bg-white relative overflow-hidden">
      <div className="absolute inset-0 mesh-grid-light opacity-80" />
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-14">
          <span className="tag-brand mb-4 inline-block">Why TheFutureMinds.ai</span>
          <h2
            className="font-manrope font-black text-slate-950 tracking-tight mb-4"
            style={{ fontSize: "clamp(1.875rem,4vw,3rem)", letterSpacing: "-0.035em", lineHeight: 1.1 }}
          >
            Everything you need to<span className="text-gradient-brand"> level up faster</span>
          </h2>
          <p className="text-sm sm:text-base md:text-lg text-slate-500 max-w-xl mx-auto leading-relaxed">
            Built for engineers, analysts, and builders serious about measurable career ROI.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {WHY_CARDS.map((card) => {
            const Icon = iconMap[card.icon];
            return (
              <div
                key={card.title}
                className={`group relative p-6 rounded-2xl border border-slate-200/80 bg-white hover:shadow-lg hover:border-indigo-200 hover:-translate-y-1 transition-all duration-300 overflow-hidden ${
                  card.wide ? "sm:col-span-2 lg:col-span-2" : ""
                }`}
              >
                <div
                  className={`absolute inset-0 rounded-2xl bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${card.hoverBg}`}
                />
                <div className="relative z-10">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.iconBg} flex items-center justify-center mb-5 shadow-md group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-[0.9375rem] mb-2">{card.title}</h3>
                  <p className="text-[0.875rem] text-slate-500 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export interface StoryItem {
  initials: string;
  name: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  quote: string;
}

export function SuccessStoriesSection({ stories }: { stories?: StoryItem[] }) {
  const baseStories = stories?.length ? stories : SUCCESS_STORIES;
  const rowA = [...baseStories, ...baseStories];
  const rowB = [...baseStories.slice().reverse(), ...baseStories.slice().reverse()];

  return (
    <section className="py-12 sm:py-20 bg-slate-50 overflow-hidden border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 text-center mb-12">
        <span className="tag-brand mb-4 inline-block">Verified Member Outcomes</span>
        <h2
          className="font-manrope font-black text-slate-950 tracking-tight mb-4"
          style={{ fontSize: "clamp(1.875rem,4vw,3rem)", letterSpacing: "-0.035em", lineHeight: 1.1 }}
        >
          Real learners.<span className="text-gradient-brand"> Real offers.</span>
        </h2>
        <p className="text-sm sm:text-base text-slate-500 max-w-xl mx-auto">
          Join thousands accelerating into top engineering, AI, and product roles on TheFutureMinds.ai.
        </p>
      </div>

      <div className="space-y-5 marquee-wrapper">
        <div className="flex w-max animate-marquee gap-5">
          {rowA.map((s, idx) => (
            <div
              key={`sa-${idx}`}
              className="w-[330px] bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex-none"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs flex-none">
                    {s.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{s.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{s.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full border flex-none ${s.badgeColor}`}
                >
                  {s.badge}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">{s.quote}</p>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex w-max animate-marquee-reverse gap-5">
          {rowB.map((s, idx) => (
            <div
              key={`sb-${idx}`}
              className="w-[330px] bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex-none"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold text-xs flex-none">
                    {s.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{s.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{s.subtitle}</p>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full border flex-none ${s.badgeColor}`}
                >
                  {s.badge}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">{s.quote}</p>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center mt-10">
        <Link
          href="/success-stories"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-7 py-3 text-sm transition-colors shadow-sm"
        >
          See All Success Stories
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

export function BottomCtaSection() {
  return (
    <section className="py-14 sm:py-24 bg-[#090D16] relative overflow-hidden">
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full blur-[160px] pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse,rgba(79,70,229,0.22) 0%,rgba(6,182,212,0.14) 50%,transparent 70%)",
        }}
      />
      <div className="absolute inset-0 grid-pattern-dark" />

      <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 text-center">
        <div className="inline-flex items-center gap-2 bg-cyan-500/15 border border-cyan-500/25 text-cyan-300 font-semibold text-xs px-4 py-2 rounded-full mb-8 uppercase tracking-widest">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          TheFutureMinds.ai · Book instantly
        </div>

        <h2
          className="font-manrope font-black text-white mb-6 leading-tight"
          style={{ fontSize: "clamp(2.5rem,6vw,5rem)", letterSpacing: "-0.04em" }}
        >
          Your breakthrough
          <br />
          <span className="text-gradient-animated">session awaits.</span>
        </h2>

        <p className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-8 leading-relaxed">
          Stop guessing your next move. Spend 30 focused minutes with someone already building where
          you want to work.
        </p>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {BREAKTHROUGH_CHIPS.map((chip) => (
            <Link
              key={chip.label}
              href={chip.href}
              className="rounded-xl bg-white/[0.06] border border-white/10 px-4 py-1.5 text-xs font-medium text-white/75 hover:border-cyan-400 hover:text-white transition-colors"
            >
              {chip.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3.5 mb-14">
          <a
            href="#browse"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold px-8 py-4 text-sm shadow-[0_12px_36px_rgba(79,70,229,0.4)] transition-all"
          >
            Find my mentor
            <ArrowRight className="w-4 h-4" />
          </a>
          <Link
            href="/become-a-mentor"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold px-8 py-4 text-sm transition-all"
          >
            Become a mentor
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 max-w-3xl mx-auto pt-10 border-t border-white/10">
          {[
            ["129+", "Verified mentors"],
            ["500+", "Sessions completed"],
            ["4.8★", "Average rating"],
            ["5+", "Countries"],
          ].map(([val, label]) => (
            <div key={label}>
              <p className="text-3xl sm:text-4xl font-black text-white">{val}</p>
              <p className="text-xs text-slate-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <div className="bg-white">
      <section aria-labelledby="home-faq-heading" className="mx-auto max-w-4xl px-4 py-14 sm:py-20">
        <div className="mb-10">
          <div className="w-8 h-1 bg-indigo-600 rounded-full mb-4" />
          <h2 id="home-faq-heading" className="font-manrope text-2xl sm:text-3xl font-black text-slate-950">
            Frequently asked questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.num}
              className="group rounded-xl border border-slate-200 bg-slate-50/70 transition-colors duration-200 open:border-indigo-200 open:bg-white"
            >
              <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-4 font-semibold text-sm text-slate-900">
                <span className="flex items-center gap-3">
                  <span className="text-xs font-bold text-indigo-500">{item.num}</span>
                  <span>{item.question}</span>
                </span>
                <span className="text-slate-400 text-lg leading-none group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <div className="px-5 pb-4 pl-12 text-sm text-slate-600 leading-relaxed">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
