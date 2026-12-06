import { ArrowRight, Star } from "lucide-react";
import Link from "next/link";
import { getDynamicSuccessStories } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function SuccessStoriesPage() {
  const stories = getDynamicSuccessStories();

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="tag-brand inline-block mb-3">Real Results</span>
          <h1 className="font-manrope text-3xl sm:text-5xl font-black text-slate-950 tracking-tight mb-4">
            From setbacks to job offers
          </h1>
          <p className="text-slate-500 text-sm sm:text-base mb-8">
            See how TheFutureMinds.ai mentees landed their dream jobs within months through expert
            1:1 mentorship and targeted preparation.
          </p>

          <div className="grid grid-cols-3 gap-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div>
              <p className="text-2xl sm:text-3xl font-black text-indigo-600">300+</p>
              <p className="text-xs text-slate-500 mt-1">Mentees Placed</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-violet-600">42 LPA</p>
              <p className="text-xs text-slate-500 mt-1">Highest Package</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-cyan-600">4.8/5</p>
              <p className="text-xs text-slate-500 mt-1">Average Rating</p>
            </div>
          </div>
        </div>

        <h2 className="font-manrope text-2xl font-black text-slate-950 mb-6">What Our Mentees Say</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {stories.map((story) => (
            <div
              key={story.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
                      {story.initials}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-950">{story.name}</p>
                      <p className="text-xs text-slate-500">{story.subtitle}</p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${story.badgeColor}`}
                  >
                    {story.badge}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">{story.quote}</p>
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: story.rating || 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            href="/mentors"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-8 py-3.5 text-sm transition-colors"
          >
            Find Your Mentor
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
