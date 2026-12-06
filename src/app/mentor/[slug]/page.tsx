import { Briefcase, Calendar, CheckCircle, Globe, MapPin, Star } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MentorProfileClient } from "@/components/MentorProfileClient";
import { withDbRetry } from "@/lib/db";
import { getMentorEngine } from "@/lib/engine";
import {
  getDynamicMentorBySlug,
  parseJsonArray,
  parseMentorSchedule,
  splitHeadline,
} from "@/lib/store";
import { MentorWorkItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function MentorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mentor = getDynamicMentorBySlug(slug);
  if (!mentor) notFound();

  const { role, company } = splitHeadline(mentor.headline);
  const tags = parseJsonArray<string>(mentor.tags);
  const tools = parseJsonArray<string>(mentor.tools);
  const languages = parseJsonArray<string>(mentor.languages);
  const forWhom = parseJsonArray<string>(mentor.forWhom);
  const workHistory = parseJsonArray<MentorWorkItem>(mentor.workHistory);
  const schedule = parseMentorSchedule(mentor.nextAvailable);

  const similarMentors = getMentorEngine().getSimilarMentors(slug, 6);

  const dbData = withDbRetry((db) => {
    const rawReviews = db
      .prepare(
        "SELECT id, reviewer_name as reviewerName, rating, comment, verified, created_at as createdAt FROM reviews WHERE mentor_slug = ? ORDER BY created_at DESC LIMIT 20"
      )
      .all(slug);
    const reviews = rawReviews.map((r) => ({
      id: String(r.id),
      reviewerName: String(r.reviewerName),
      rating: Number(r.rating),
      comment: String(r.comment),
      verified: Boolean(r.verified),
      createdAt: String(r.createdAt),
    }));

    const rawSlots = db
      .prepare(
        "SELECT slot_day as slotDay, slot_time as slotTime FROM bookings WHERE mentor_slug = ? AND status = 'CONFIRMED'"
      )
      .all(slug);
    const takenSlots = rawSlots.map((s) => ({
      slotDay: String(s.slotDay),
      slotTime: String(s.slotTime),
    }));
    return { reviews, takenSlots };
  });

  const liveRating =
    dbData.reviews.length > 0
      ? (
          dbData.reviews.reduce((sum, r) => sum + Number(r.rating), 0) / dbData.reviews.length
        ).toFixed(1)
      : "4.8";

  return (
    <div className="pt-24 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="mb-6 text-xs text-slate-500 flex items-center gap-2">
          <Link href="/" className="hover:text-indigo-600">Home</Link>
          <span>/</span>
          <Link href="/mentors" className="hover:text-indigo-600">Mentors</Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">{mentor.user.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row gap-6">
              {mentor.image || mentor.user.image ? (
                <img
                  src={mentor.image || mentor.user.image || ""}
                  alt={mentor.user.name}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover flex-none bg-slate-100"
                />
              ) : (
                <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-black text-3xl flex items-center justify-center flex-none">
                  {mentor.user.name.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="font-manrope text-2xl sm:text-3xl font-black text-slate-950">
                    {mentor.user.name}
                  </h1>
                  <CheckCircle className="w-5 h-5 text-indigo-600" />
                  <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {liveRating}
                  </span>
                </div>
                <p className="text-sm font-semibold text-indigo-600 mb-2">
                  {role} {company ? `@ ${company}` : ""}
                </p>

                <div className="flex flex-wrap gap-4 text-xs text-slate-500 mb-4">
                  {mentor.yearsExp && (
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5" />
                      {mentor.yearsExp} yrs experience
                    </span>
                  )}
                  {mentor.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {mentor.location}
                    </span>
                  )}
                  {languages.length > 0 && (
                    <span className="flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" />
                      {languages.join(", ")}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {tags.map((t) => (
                    <span key={t} className="tag-brand !text-[11px] !py-1 !px-3">
                      {t}
                    </span>
                  ))}
                  {forWhom.map((w) => (
                    <span key={w} className="tag-purple !text-[11px] !py-1 !px-3">
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
              <h2 className="text-lg font-bold text-slate-950 mb-3">About Mentor</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {mentor.bio}
              </p>
            </div>

            {tools.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-slate-950 mb-4">Skills &amp; Tools</h2>
                <div className="flex flex-wrap gap-2">
                  {tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {workHistory.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-slate-950 mb-4">Work Experience</h2>
                <div className="space-y-4">
                  {workHistory.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                      <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs flex-none">
                        {item.company.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{item.role}</p>
                        <p className="text-xs text-slate-600">{item.company}</p>
                        {(item.startMonth || item.endMonth) && (
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {item.startMonth} - {item.endMonth || "Present"}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <MentorProfileClient
              mentorSlug={mentor.slug}
              mentorName={mentor.user.name}
              trialPrice={mentor.trialPriceRupees}
              schedule={schedule}
              initialReviews={dbData.reviews}
              initialTakenSlots={dbData.takenSlots}
            />
          </div>

          <aside className="bg-white rounded-2xl border border-slate-200 p-6 sticky top-24 space-y-5 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-slate-950">Book a session</h2>
              <p className="text-xs text-slate-500 mt-1">
                1:1 video call on Google Meet or Zoom
              </p>
            </div>

            <Link
              href={`/${mentor.slug}/book/trial`}
              className="block w-full bg-slate-950 hover:bg-indigo-600 text-white font-black text-sm px-4 py-3.5 rounded-xl transition-all text-center shadow-sm"
            >
              Book Trial Session
              <br />
              <span className="text-xs font-bold opacity-90">
                for ₹{mentor.trialPriceRupees}/- (Promo: TFMFIRST)
              </span>
            </Link>

            {mentor.services?.length > 0 && (
              <div className="space-y-2.5 pt-3 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  1:1 Services (Click to Pay)
                </p>
                {mentor.services.map((svc) => (
                  <Link
                    key={svc.id}
                    href={`/${mentor.slug}/book/trial?service=${svc.id}`}
                    className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2 hover:border-indigo-500 hover:bg-indigo-50/40 transition-colors"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">{svc.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {svc.duration ? `${svc.duration} mins` : "Monthly Plan"}
                      </p>
                    </div>
                    <span className="text-xs font-black text-indigo-600">
                      ₹{Math.round((svc.sellingPrice ?? svc.price) / 100)} →
                    </span>
                  </Link>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-emerald-600 font-semibold pt-2 border-t border-slate-100">
              <Calendar className="w-4 h-4" />
              Live mentor calendar · {dbData.takenSlots.length} booked
            </div>
          </aside>
        </div>

        <div className="mt-14">
          <div className="flex items-center justify-between gap-2 mb-6">
            <h2 className="text-xl font-black text-slate-950">Recommended Similar Mentors</h2>
            <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              TF-IDF Cosine Similarity
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {similarMentors.map(({ mentor: om, similarity, sharedSkills }) => {
              const info = splitHeadline(om.headline);
              return (
                <Link
                  key={om.slug}
                  href={`/mentor/${om.slug}`}
                  className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3 hover:border-indigo-500 transition-colors"
                >
                  {om.image || om.user.image ? (
                    <img
                      src={om.image || om.user.image || ""}
                      alt={om.user.name}
                      className="w-12 h-12 rounded-xl object-cover bg-slate-100"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-black text-sm flex items-center justify-center flex-none">
                      {om.user.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">{om.user.name}</p>
                      <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded flex-none">
                        {Math.round(similarity * 100)}% sim
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {info.role} {info.company ? `@ ${info.company}` : ""}
                    </p>
                    {sharedSkills.length > 0 && (
                      <p className="text-[10px] text-emerald-600 truncate mt-0.5">
                        Shared: {sharedSkills.join(", ")}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
